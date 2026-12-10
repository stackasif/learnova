import Attendance from '../models/Attendance.js';

// GET /api/attendance — Get attendance records with optional filters
export async function getAttendanceRecords(req, res) {
  try {
    const { date = '', department = '', courseId = '', trainerId = '', status = '' } = req.query;
    const filter = {};

    if (date) filter.date = date;
    if (department) filter.department = department;
    if (courseId) filter.courseId = courseId;
    if (status) filter.status = status;
    if (trainerId === 'unassigned') {
      filter.trainerId = null;
    } else if (trainerId) {
      filter.$or = [{ trainerId }, { trainerIds: trainerId }];
    }

    const records = await Attendance.find(filter).sort({ date: -1, studentName: 1 });

    return res.json({
      success: true,
      data: records,
    });
  } catch (error) {
    console.error('getAttendanceRecords error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load attendance records.',
    });
  }
}

// GET /api/attendance/date/:date — Get attendance records for a specific date
export async function getAttendanceByDate(req, res) {
  try {
    const records = await Attendance.find({ date: req.params.date }).sort({ studentName: 1 });
    return res.json({
      success: true,
      data: records,
    });
  } catch (error) {
    console.error('getAttendanceByDate error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load attendance for date.',
    });
  }
}

// POST /api/attendance/bulk — Save or update attendance snapshots for a date without duplicates
export async function markAttendanceBulk(req, res) {
  try {
    const { date, entries } = req.body;

    if (!date || !Array.isArray(entries) || entries.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Attendance date and student entries are required.',
      });
    }

    const validStatuses = ['Present', 'Absent', 'Late'];
    const savedRecords = [];

    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      if (!entry.studentId || !validStatuses.includes(entry.status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid attendance entry at index ${i}.`,
        });
      }

      const trainerIds = Array.isArray(entry.trainerIds)
        ? entry.trainerIds
        : entry.trainerId
          ? [entry.trainerId]
          : [];

      const updated = await Attendance.findOneAndUpdate(
        { studentId: entry.studentId, date },
        {
          $set: {
            studentId: entry.studentId,
            studentName: entry.studentName || 'Unknown Student',
            courseId: entry.courseId || null,
            courseName: entry.courseName || 'Not Assigned',
            department: entry.department || 'Unassigned',
            trainerIds,
            trainerId: trainerIds[0] || null,
            trainerName: entry.trainerName || 'Not Assigned Yet',
            date,
            status: entry.status,
            initials: entry.initials || 'ST',
            avatarStyle: entry.avatarStyle || 'bg-dark-navy text-on-dark-navy',
          },
        },
        { upsert: true, new: true }
      );

      savedRecords.push(updated);
    }

    return res.json({
      success: true,
      message: `Attendance saved for ${date}.`,
      data: savedRecords,
    });
  } catch (error) {
    console.error('markAttendanceBulk error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to save attendance.',
    });
  }
}

// PUT /api/attendance/:id — Update status of a single attendance record (preserves snapshots)
export async function updateAttendanceRecord(req, res) {
  try {
    const { status, studentId, date } = req.body;
    const validStatuses = ['Present', 'Absent', 'Late'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Present, Absent, or Late.',
      });
    }

    let record = null;
    if (req.params.id && req.params.id !== 'by-key') {
      record = await Attendance.findById(req.params.id);
    }
    if (!record && studentId && date) {
      record = await Attendance.findOne({ studentId, date });
    }

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found.',
      });
    }

    record.status = status;
    await record.save();

    return res.json({
      success: true,
      message: 'Attendance status updated.',
      data: record,
    });
  } catch (error) {
    console.error('updateAttendanceRecord error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update attendance status.',
    });
  }
}

// DELETE /api/attendance/:id — Delete a single attendance record
export async function deleteAttendanceRecord(req, res) {
  try {
    const record = await Attendance.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found.',
      });
    }

    return res.json({
      success: true,
      message: 'Attendance record deleted.',
      data: record,
    });
  } catch (error) {
    console.error('deleteAttendanceRecord error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete attendance record.',
    });
  }
}
