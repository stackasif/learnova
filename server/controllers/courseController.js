import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Student from '../models/Student.js';
import Trainer from '../models/Trainer.js';
import { generateNextId } from '../utils/generateId.js';

const ICON_KEYS_BY_DEPT = {
  'Web Development': 'computer',
  'Data & AI': 'analytics',
  Programming: 'calculate',
  'Business & Training': 'business',
};

async function findCourseByParam(idParam) {
  let course = await Course.findOne({ courseId: idParam });
  if (!course && mongoose.Types.ObjectId.isValid(idParam)) {
    course = await Course.findById(idParam);
  }
  return course;
}

// Validate that all provided trainer IDs exist in the Trainer collection
async function validateTrainerIds(trainerIds) {
  if (!Array.isArray(trainerIds) || trainerIds.length === 0) {
    return [];
  }
  const cleanIds = [...new Set(trainerIds.filter(Boolean))];
  if (cleanIds.length === 0) {
    return [];
  }
  const foundTrainers = await Trainer.find({ trainerId: { $in: cleanIds } }).lean();
  if (foundTrainers.length !== cleanIds.length) {
    return null;
  }
  return cleanIds;
}

// GET /api/courses — Get all courses with live enrolled student counts
export async function getCourses(req, res) {
  try {
    const courses = await Course.find({}).sort({ createdAt: -1 });
    const students = await Student.find({}, { courseId: 1 }).lean();

    // Count enrolled students per courseId
    const enrolledCounts = {};
    for (let i = 0; i < students.length; i += 1) {
      const cId = students[i].courseId;
      if (cId) {
        enrolledCounts[cId] = (enrolledCounts[cId] || 0) + 1;
      }
    }

    const result = courses.map((course) => ({
      ...course.toJSON(),
      enrolledCount: enrolledCounts[course.courseId] || 0,
    }));

    return res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('getCourses error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load courses.',
    });
  }
}

// GET /api/courses/:id — Get one course
export async function getCourseById(req, res) {
  try {
    const course = await findCourseByParam(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    const enrolledCount = await Student.countDocuments({ courseId: course.courseId });

    return res.json({
      success: true,
      data: {
        ...course.toJSON(),
        enrolledCount,
      },
    });
  } catch (error) {
    console.error('getCourseById error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load course.',
    });
  }
}

// POST /api/courses — Add a new course
export async function createCourse(req, res) {
  try {
    const name = (req.body.courseName || req.body.name || '').trim();
    const code = (req.body.courseCode || req.body.code || '').trim().toUpperCase();
    const department = (req.body.department || '').trim();
    const duration = (req.body.duration || '').trim();
    const fee = Number(req.body.fee);
    const description = (req.body.description || '').trim();
    const rawStatus = req.body.status || 'Active';
    const status = String(rawStatus).toLowerCase() === 'inactive' ? 'Inactive' : 'Active';

    if (!name || !code || !department || !duration || Number.isNaN(fee) || fee < 0) {
      return res.status(400).json({
        success: false,
        message: 'Course name, code, department, duration, and valid fee are required.',
      });
    }

    const duplicateCode = await Course.findOne({ code });
    if (duplicateCode) {
      return res.status(409).json({
        success: false,
        message: 'Course code must be unique.',
      });
    }

    const duplicateName = await Course.findOne({
      name: { $regex: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    });
    if (duplicateName) {
      return res.status(409).json({
        success: false,
        message: 'Course name must be unique.',
      });
    }

    const rawTrainerIds = Array.isArray(req.body.trainerIds)
      ? req.body.trainerIds
      : req.body.trainerId
        ? [req.body.trainerId]
        : [];
    const validatedTrainerIds = await validateTrainerIds(rawTrainerIds);
    if (validatedTrainerIds === null) {
      return res.status(400).json({
        success: false,
        message: 'One or more selected trainers do not exist.',
      });
    }

    const courseId = await generateNextId(Course, 'courseId', 'LRN-CRS-');

    const newCourse = await Course.create({
      courseId,
      code,
      name,
      department,
      trainerIds: validatedTrainerIds,
      trainerId: validatedTrainerIds[0] || null,
      duration,
      fee,
      description,
      status,
      iconKey: ICON_KEYS_BY_DEPT[department] || 'book',
    });

    return res.status(201).json({
      success: true,
      message: 'Course added successfully.',
      data: newCourse,
    });
  } catch (error) {
    console.error('createCourse error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create course.',
    });
  }
}

// PUT /api/courses/:id — Update an existing course
export async function updateCourse(req, res) {
  try {
    const course = await findCourseByParam(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    const name = (req.body.courseName || req.body.name || course.name).trim();
    const code = (req.body.courseCode || req.body.code || course.code).trim().toUpperCase();
    const department = (req.body.department || course.department).trim();
    const duration = (req.body.duration || course.duration).trim();
    const fee = req.body.fee !== undefined ? Number(req.body.fee) : course.fee;

    if (!name || !code || !department || !duration || Number.isNaN(fee) || fee < 0) {
      return res.status(400).json({
        success: false,
        message: 'Course name, code, department, duration, and valid fee are required.',
      });
    }

    const duplicateCode = await Course.findOne({ code, _id: { $ne: course._id } });
    if (duplicateCode) {
      return res.status(409).json({
        success: false,
        message: 'Another course already uses this code.',
      });
    }

    const rawTrainerIds = Array.isArray(req.body.trainerIds)
      ? req.body.trainerIds
      : req.body.trainerId !== undefined
        ? req.body.trainerId
          ? [req.body.trainerId]
          : []
        : course.trainerIds;
    const validatedTrainerIds = await validateTrainerIds(rawTrainerIds);
    if (validatedTrainerIds === null) {
      return res.status(400).json({
        success: false,
        message: 'One or more selected trainers do not exist.',
      });
    }

    const rawStatus = req.body.status !== undefined ? req.body.status : course.status;

    course.name = name;
    course.code = code;
    course.department = department;
    course.trainerIds = validatedTrainerIds;
    course.trainerId = validatedTrainerIds[0] || null;
    course.duration = duration;
    course.fee = fee;
    course.description =
      req.body.description !== undefined ? String(req.body.description).trim() : course.description;
    course.status = String(rawStatus).toLowerCase() === 'inactive' ? 'Inactive' : 'Active';
    course.iconKey = ICON_KEYS_BY_DEPT[department] || course.iconKey || 'book';

    await course.save();

    return res.json({
      success: true,
      message: 'Course updated successfully.',
      data: course,
    });
  } catch (error) {
    console.error('updateCourse error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update course.',
    });
  }
}

// DELETE /api/courses/:id — Safe course deletion preserving enrolled students & historical attendance
export async function deleteCourse(req, res) {
  try {
    const course = await findCourseByParam(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found.',
      });
    }

    // Mark enrolled students as 'Course Removed' before deleting the course
    const updateResult = await Student.updateMany(
      { courseId: course.courseId },
      {
        $set: {
          courseId: null,
          legacyCourseName: course.name,
          migrationStatus: 'Course Removed',
        },
      }
    );

    await course.deleteOne();

    return res.json({
      success: true,
      message: 'Course deleted safely. Student records and attendance history were preserved.',
      data: {
        deletedCourse: course,
        affectedStudentsCount: updateResult.modifiedCount || 0,
      },
    });
  } catch (error) {
    console.error('deleteCourse error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete course safely.',
    });
  }
}
