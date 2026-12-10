import mongoose from 'mongoose';
import Student from '../models/Student.js';
import Course from '../models/Course.js';
import { formatDisplayDate, generateNextId, getInitials } from '../utils/generateId.js';

const AVATAR_STYLES = [
  'bg-dark-navy text-on-dark-navy',
  'bg-surface-muted text-on-surface border border-border',
  'bg-muted-gold text-on-muted-gold',
];

// Find a student by custom studentId (LRN-2026-001) or MongoDB _id
async function findStudentByParam(idParam) {
  let student = await Student.findOne({ studentId: idParam });
  if (!student && mongoose.Types.ObjectId.isValid(idParam)) {
    student = await Student.findById(idParam);
  }
  return student;
}

// GET /api/students — Get all students with optional search & filters
export async function getStudents(req, res) {
  try {
    const { search = '', department = '', courseId = '', status = '' } = req.query;

    const students = await Student.find({}).sort({ createdAt: -1 });
    const courses = await Course.find({}).lean();

    // Build a quick course lookup map by courseId
    const courseMap = {};
    for (let i = 0; i < courses.length; i += 1) {
      courseMap[courses[i].courseId] = courses[i];
    }

    const queryText = String(search).trim().toLowerCase();
    const filtered = [];

    for (let i = 0; i < students.length; i += 1) {
      const s = students[i];
      const matchedCourse = s.courseId ? courseMap[s.courseId] : null;
      const studentDept = matchedCourse ? matchedCourse.department : 'Pending Review';

      if (queryText) {
        const matchesQuery =
          s.name.toLowerCase().includes(queryText) ||
          s.studentId.toLowerCase().includes(queryText) ||
          s.email.toLowerCase().includes(queryText);
        if (!matchesQuery) continue;
      }

      if (department && studentDept !== department) continue;
      if (courseId && s.courseId !== courseId) continue;
      if (status && s.status !== status) continue;

      filtered.push(s);
    }

    return res.json({
      success: true,
      data: filtered,
    });
  } catch (error) {
    console.error('getStudents error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load students.',
    });
  }
}

// GET /api/students/:id — Get a single student
export async function getStudentById(req, res) {
  try {
    const student = await findStudentByParam(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    return res.json({
      success: true,
      data: student,
    });
  } catch (error) {
    console.error('getStudentById error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load student.',
    });
  }
}

// POST /api/students — Add a new student
export async function createStudent(req, res) {
  try {
    const fullName = (req.body.fullName || req.body.name || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const phone = (req.body.phone || '').trim();
    const dob = req.body.dob || '';
    const gender = req.body.gender || '';
    const courseId = req.body.courseId || null;
    const enrollmentDate = req.body.enrollmentDate || '';
    const rawStatus = req.body.status || 'Active';
    const status = String(rawStatus).toLowerCase() === 'inactive' ? 'Inactive' : 'Active';

    if (!fullName || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and phone number are required.',
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      });
    }

    const existingEmail = await Student.findOne({ email });
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: 'A student with this email already exists.',
      });
    }

    // Validate courseId if provided
    if (courseId) {
      const courseExists = await Course.findOne({ courseId });
      if (!courseExists) {
        return res.status(400).json({
          success: false,
          message: 'Selected course does not exist.',
        });
      }
    }

    const studentId = await generateNextId(Student, 'studentId', 'LRN-2026-');
    const totalCount = await Student.countDocuments();

    const newStudent = await Student.create({
      studentId,
      initials: getInitials(fullName),
      name: fullName,
      email,
      phone,
      dob,
      gender,
      courseId,
      legacyCourseName: null,
      migrationStatus: null,
      enrollmentDate,
      date: formatDisplayDate(enrollmentDate),
      status,
      avatarStyle: AVATAR_STYLES[totalCount % AVATAR_STYLES.length],
    });

    return res.status(201).json({
      success: true,
      message: 'Student added successfully.',
      data: newStudent,
    });
  } catch (error) {
    console.error('createStudent error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create student.',
    });
  }
}

// PUT /api/students/:id — Update an existing student
export async function updateStudent(req, res) {
  try {
    const student = await findStudentByParam(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    const fullName = (req.body.fullName || req.body.name || student.name).trim();
    const email = (req.body.email || student.email).trim().toLowerCase();
    const phone = (req.body.phone || student.phone).trim();

    if (!fullName || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and phone number are required.',
      });
    }

    const duplicateEmail = await Student.findOne({
      email,
      _id: { $ne: student._id },
    });
    if (duplicateEmail) {
      return res.status(409).json({
        success: false,
        message: 'Another student already uses this email address.',
      });
    }

    const nextCourseId =
      req.body.courseId !== undefined ? req.body.courseId || null : student.courseId;

    if (nextCourseId) {
      const courseExists = await Course.findOne({ courseId: nextCourseId });
      if (!courseExists) {
        return res.status(400).json({
          success: false,
          message: 'Selected course does not exist.',
        });
      }
    }

    const enrollmentDate =
      req.body.enrollmentDate !== undefined ? req.body.enrollmentDate : student.enrollmentDate;
    const rawStatus = req.body.status !== undefined ? req.body.status : student.status;

    student.initials = getInitials(fullName);
    student.name = fullName;
    student.email = email;
    student.phone = phone;
    student.dob = req.body.dob !== undefined ? req.body.dob : student.dob;
    student.gender = req.body.gender !== undefined ? req.body.gender : student.gender;
    student.courseId = nextCourseId;
    if (nextCourseId) {
      student.legacyCourseName = null;
      student.migrationStatus = null;
    }
    student.enrollmentDate = enrollmentDate;
    student.date = formatDisplayDate(enrollmentDate);
    student.status = String(rawStatus).toLowerCase() === 'inactive' ? 'Inactive' : 'Active';

    await student.save();

    return res.json({
      success: true,
      message: 'Student updated successfully.',
      data: student,
    });
  } catch (error) {
    console.error('updateStudent error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update student.',
    });
  }
}

// DELETE /api/students/:id — Delete a student
export async function deleteStudent(req, res) {
  try {
    const student = await findStudentByParam(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    await student.deleteOne();

    return res.json({
      success: true,
      message: 'Student deleted successfully.',
      data: student,
    });
  } catch (error) {
    console.error('deleteStudent error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete student.',
    });
  }
}
