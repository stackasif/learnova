import Settings from '../models/Settings.js';
import Student from '../models/Student.js';
import Trainer from '../models/Trainer.js';
import Course from '../models/Course.js';
import Attendance from '../models/Attendance.js';

// GET /api/settings — Get institute profile settings
export async function getSettings(req, res) {
  try {
    let settings = await Settings.findOne({ key: 'default' });
    if (!settings) {
      settings = await Settings.create({ key: 'default' });
    }

    return res.json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error('getSettings error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load institute settings.',
    });
  }
}

// PUT /api/settings — Update institute profile settings
export async function updateSettings(req, res) {
  try {
    const { instituteName, contactEmail, contactPhone, website, address, description } = req.body;

    if (!instituteName || !contactEmail) {
      return res.status(400).json({
        success: false,
        message: 'Institute name and contact email are required.',
      });
    }

    const updated = await Settings.findOneAndUpdate(
      { key: 'default' },
      {
        $set: {
          instituteName: String(instituteName).trim(),
          contactEmail: String(contactEmail).trim(),
          contactPhone: String(contactPhone || '').trim(),
          website: String(website || '').trim(),
          address: String(address || '').trim(),
          description: String(description || '').trim(),
        },
      },
      { upsert: true, new: true }
    );

    return res.json({
      success: true,
      message: 'Institute settings saved successfully.',
      data: updated,
    });
  } catch (error) {
    console.error('updateSettings error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to save institute settings.',
    });
  }
}

// POST /api/settings/import — Safely import localStorage/seed records into MongoDB without overwriting existing records
export async function importInstituteData(req, res) {
  try {
    const { trainers = [], courses = [], students = [], attendance = [], settings = null } =
      req.body;

    const summary = {
      trainersInserted: 0,
      coursesInserted: 0,
      studentsInserted: 0,
      attendanceInserted: 0,
      settingsUpdated: false,
    };

    // 1. Import Trainers (skip if trainerId or email already exists)
    for (let i = 0; i < trainers.length; i += 1) {
      const t = trainers[i];
      const tId = t.trainerId || t.id;
      const tEmail = (t.email || '').trim().toLowerCase();
      if (!tId || !tEmail) continue;

      const exists = await Trainer.findOne({ $or: [{ trainerId: tId }, { email: tEmail }] });
      if (!exists) {
        await Trainer.create({
          trainerId: tId,
          initials: t.initials || 'TR',
          name: t.name,
          email: tEmail,
          phone: t.phone || 'N/A',
          dob: t.dob || '',
          gender: t.gender || '',
          departments: Array.isArray(t.departments) ? t.departments : [],
          specialization: t.specialization || '',
          joiningDate: t.joiningDate || '',
          date: t.date || '',
          status: t.status === 'Inactive' ? 'Inactive' : 'Active',
          avatarStyle: t.avatarStyle || 'bg-dark-navy text-on-dark-navy',
        });
        summary.trainersInserted += 1;
      }
    }

    // 2. Import Courses (skip if courseId or code already exists)
    for (let i = 0; i < courses.length; i += 1) {
      const c = courses[i];
      const cId = c.courseId || c.id;
      const cCode = (c.code || '').trim().toUpperCase();
      if (!cId || !cCode) continue;

      const exists = await Course.findOne({ $or: [{ courseId: cId }, { code: cCode }] });
      if (!exists) {
        const trainerIds = Array.isArray(c.trainerIds)
          ? c.trainerIds
          : c.trainerId
            ? [c.trainerId]
            : [];
        await Course.create({
          courseId: cId,
          code: cCode,
          name: c.name,
          department: c.department,
          trainerIds,
          trainerId: trainerIds[0] || null,
          duration: c.duration || '3 Months',
          fee: Number(c.fee) || 0,
          description: c.description || '',
          status: c.status === 'Inactive' ? 'Inactive' : 'Active',
          iconKey: c.iconKey || 'book',
        });
        summary.coursesInserted += 1;
      }
    }

    // 3. Import Students (skip if studentId or email already exists)
    for (let i = 0; i < students.length; i += 1) {
      const s = students[i];
      const sId = s.studentId || s.id;
      const sEmail = (s.email || '').trim().toLowerCase();
      if (!sId || !sEmail) continue;

      const exists = await Student.findOne({ $or: [{ studentId: sId }, { email: sEmail }] });
      if (!exists) {
        await Student.create({
          studentId: sId,
          initials: s.initials || 'ST',
          name: s.name,
          email: sEmail,
          phone: s.phone || 'N/A',
          dob: s.dob || '',
          gender: s.gender || '',
          courseId: s.courseId || null,
          legacyCourseName: s.legacyCourseName || null,
          migrationStatus: s.migrationStatus || null,
          enrollmentDate: s.enrollmentDate || '',
          date: s.date || '',
          status: s.status === 'Inactive' ? 'Inactive' : 'Active',
          avatarStyle: s.avatarStyle || 'bg-dark-navy text-on-dark-navy',
        });
        summary.studentsInserted += 1;
      }
    }

    // 4. Import Attendance Snapshots (skip if studentId + date already exists)
    for (let i = 0; i < attendance.length; i += 1) {
      const a = attendance[i];
      if (!a.studentId || !a.date) continue;

      const exists = await Attendance.findOne({ studentId: a.studentId, date: a.date });
      if (!exists) {
        const trainerIds = Array.isArray(a.trainerIds)
          ? a.trainerIds
          : a.trainerId
            ? [a.trainerId]
            : [];
        await Attendance.create({
          studentId: a.studentId,
          studentName: a.studentName || 'Student',
          courseId: a.courseId || null,
          courseName: a.courseName || 'Unassigned',
          department: a.department || 'Unassigned',
          trainerIds,
          trainerId: trainerIds[0] || null,
          trainerName: a.trainerName || 'Not Assigned Yet',
          date: a.date,
          status: ['Present', 'Absent', 'Late'].includes(a.status) ? a.status : 'Present',
          initials: a.initials || 'ST',
          avatarStyle: a.avatarStyle || 'bg-dark-navy text-on-dark-navy',
        });
        summary.attendanceInserted += 1;
      }
    }

    // 5. Create Settings only if none exist yet
    if (settings) {
      const existingSettings = await Settings.findOne({ key: 'default' });
      if (!existingSettings) {
        await Settings.create({
          key: 'default',
          instituteName: settings.instituteName,
          contactEmail: settings.contactEmail,
          contactPhone: settings.contactPhone,
          website: settings.website,
          address: settings.address,
          description: settings.description,
        });
        summary.settingsUpdated = true;
      }
    }

    return res.json({
      success: true,
      message: 'Data imported safely into MongoDB without overwriting existing records.',
      data: summary,
    });
  } catch (error) {
    console.error('importInstituteData error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to import data into MongoDB.',
    });
  }
}

// POST /api/settings/reset-demo — Reset demo collections while keeping Settings intact
export async function resetDemoData(req, res) {
  try {
    await Promise.all([
      Student.deleteMany({}),
      Trainer.deleteMany({}),
      Course.deleteMany({}),
      Attendance.deleteMany({}),
    ]);

    // Optionally re-seed from request payload if provided
    req.body = req.body || {};
    if (
      Array.isArray(req.body.trainers) ||
      Array.isArray(req.body.courses) ||
      Array.isArray(req.body.students) ||
      Array.isArray(req.body.attendance)
    ) {
      return importInstituteData(req, res);
    }

    return res.json({
      success: true,
      message: 'Demo collections reset. Institute settings were preserved.',
    });
  } catch (error) {
    console.error('resetDemoData error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to reset demo data.',
    });
  }
}
