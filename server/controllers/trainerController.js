import mongoose from 'mongoose';
import Trainer from '../models/Trainer.js';
import Course from '../models/Course.js';
import { formatDisplayDate, generateNextId, getInitials } from '../utils/generateId.js';

const AVATAR_STYLES = [
  'bg-dark-navy text-on-dark-navy',
  'bg-surface-muted text-on-surface border border-border',
  'bg-muted-gold text-on-muted-gold',
];

async function findTrainerByParam(idParam) {
  let trainer = await Trainer.findOne({ trainerId: idParam });
  if (!trainer && mongoose.Types.ObjectId.isValid(idParam)) {
    trainer = await Trainer.findById(idParam);
  }
  return trainer;
}

// Sync course assignments for a trainer without removing co-trainers
async function syncTrainerCourses(trainerId, selectedCourseIds) {
  if (!Array.isArray(selectedCourseIds)) {
    return;
  }

  const selectedSet = new Set(selectedCourseIds);
  const allCourses = await Course.find({});

  for (let i = 0; i < allCourses.length; i += 1) {
    const course = allCourses[i];
    const currentIds = Array.isArray(course.trainerIds) ? [...course.trainerIds] : [];
    const isSelected = selectedSet.has(course.courseId);
    let changed = false;

    if (isSelected && !currentIds.includes(trainerId)) {
      currentIds.push(trainerId);
      changed = true;
    } else if (!isSelected && currentIds.includes(trainerId)) {
      const nextIds = currentIds.filter((id) => id !== trainerId);
      course.trainerIds = nextIds;
      course.trainerId = nextIds[0] || null;
      await course.save();
      continue;
    }

    if (changed) {
      course.trainerIds = currentIds;
      course.trainerId = currentIds[0] || null;
      await course.save();
    }
  }
}

// GET /api/trainers — Get all trainers
export async function getTrainers(req, res) {
  try {
    const trainers = await Trainer.find({}).sort({ createdAt: -1 });
    return res.json({
      success: true,
      data: trainers,
    });
  } catch (error) {
    console.error('getTrainers error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load trainers.',
    });
  }
}

// GET /api/trainers/:id — Get one trainer with assigned courses
export async function getTrainerById(req, res) {
  try {
    const trainer = await findTrainerByParam(req.params.id);
    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: 'Trainer not found.',
      });
    }

    const assignedCourses = await Course.find({
      $or: [{ trainerIds: trainer.trainerId }, { trainerId: trainer.trainerId }],
    });

    return res.json({
      success: true,
      data: {
        ...trainer.toJSON(),
        assignedCourses,
      },
    });
  } catch (error) {
    console.error('getTrainerById error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load trainer.',
    });
  }
}

// POST /api/trainers — Add a new trainer
export async function createTrainer(req, res) {
  try {
    const fullName = (req.body.fullName || req.body.name || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const phone = (req.body.phone || '').trim();
    const departments = Array.isArray(req.body.departments)
      ? req.body.departments
      : req.body.department
        ? [req.body.department]
        : [];
    const specialization = (req.body.specialization || req.body.subject || '').trim();
    const joiningDate = req.body.joiningDate || '';
    const rawStatus = req.body.status || 'Active';
    const status = String(rawStatus).toLowerCase() === 'inactive' ? 'Inactive' : 'Active';

    if (!fullName || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and phone number are required.',
      });
    }

    const existingEmail = await Trainer.findOne({ email });
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: 'A trainer with this email already exists.',
      });
    }

    const trainerId = await generateNextId(Trainer, 'trainerId', 'LRN-TRN-');
    const totalCount = await Trainer.countDocuments();

    const newTrainer = await Trainer.create({
      trainerId,
      initials: getInitials(fullName),
      name: fullName,
      email,
      phone,
      dob: req.body.dob || '',
      gender: req.body.gender || '',
      departments,
      specialization,
      joiningDate,
      date: formatDisplayDate(joiningDate),
      status,
      avatarStyle: AVATAR_STYLES[totalCount % AVATAR_STYLES.length],
    });

    if (Array.isArray(req.body.assignedCourseIds)) {
      await syncTrainerCourses(trainerId, req.body.assignedCourseIds);
    }

    return res.status(201).json({
      success: true,
      message: 'Trainer added successfully.',
      data: newTrainer,
    });
  } catch (error) {
    console.error('createTrainer error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create trainer.',
    });
  }
}

// PUT /api/trainers/:id — Update an existing trainer
export async function updateTrainer(req, res) {
  try {
    const trainer = await findTrainerByParam(req.params.id);
    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: 'Trainer not found.',
      });
    }

    const fullName = (req.body.fullName || req.body.name || trainer.name).trim();
    const email = (req.body.email || trainer.email).trim().toLowerCase();
    const phone = (req.body.phone || trainer.phone).trim();

    if (!fullName || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and phone number are required.',
      });
    }

    const duplicateEmail = await Trainer.findOne({
      email,
      _id: { $ne: trainer._id },
    });
    if (duplicateEmail) {
      return res.status(409).json({
        success: false,
        message: 'Another trainer already uses this email address.',
      });
    }

    const departments = Array.isArray(req.body.departments)
      ? req.body.departments
      : trainer.departments;
    const joiningDate =
      req.body.joiningDate !== undefined ? req.body.joiningDate : trainer.joiningDate;
    const rawStatus = req.body.status !== undefined ? req.body.status : trainer.status;

    trainer.initials = getInitials(fullName);
    trainer.name = fullName;
    trainer.email = email;
    trainer.phone = phone;
    trainer.dob = req.body.dob !== undefined ? req.body.dob : trainer.dob;
    trainer.gender = req.body.gender !== undefined ? req.body.gender : trainer.gender;
    trainer.departments = departments;
    trainer.specialization =
      req.body.specialization !== undefined
        ? String(req.body.specialization).trim()
        : trainer.specialization;
    trainer.joiningDate = joiningDate;
    trainer.date = formatDisplayDate(joiningDate);
    trainer.status = String(rawStatus).toLowerCase() === 'inactive' ? 'Inactive' : 'Active';

    await trainer.save();

    if (Array.isArray(req.body.assignedCourseIds)) {
      await syncTrainerCourses(trainer.trainerId, req.body.assignedCourseIds);
    }

    return res.json({
      success: true,
      message: 'Trainer updated successfully.',
      data: trainer,
    });
  } catch (error) {
    console.error('updateTrainer error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update trainer.',
    });
  }
}

// DELETE /api/trainers/:id — Safely delete a trainer without deleting courses or attendance
export async function deleteTrainer(req, res) {
  try {
    const trainer = await findTrainerByParam(req.params.id);
    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: 'Trainer not found.',
      });
    }

    // Remove this trainer from any course trainerIds arrays (leaving co-trainers intact)
    const affectedCourses = await Course.find({
      $or: [{ trainerIds: trainer.trainerId }, { trainerId: trainer.trainerId }],
    });

    for (let i = 0; i < affectedCourses.length; i += 1) {
      const course = affectedCourses[i];
      const nextIds = (course.trainerIds || []).filter((id) => id !== trainer.trainerId);
      course.trainerIds = nextIds;
      course.trainerId = nextIds[0] || null;
      await course.save();
    }

    await trainer.deleteOne();

    return res.json({
      success: true,
      message: 'Trainer deleted successfully. Assigned courses were safely updated.',
      data: trainer,
    });
  } catch (error) {
    console.error('deleteTrainer error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete trainer.',
    });
  }
}
