import Student from '../models/Student.js';
import Trainer from '../models/Trainer.js';
import Course from '../models/Course.js';
import Attendance from '../models/Attendance.js';

function getTodayDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// GET /api/dashboard — Calculate live dashboard statistics from MongoDB
export async function getDashboardStats(req, res) {
  try {
    const [students, trainers, courses, attendanceRecords] = await Promise.all([
      Student.find({}).sort({ enrollmentDate: -1, createdAt: -1 }),
      Trainer.find({}).sort({ createdAt: -1 }),
      Course.find({}).sort({ createdAt: -1 }),
      Attendance.find({}).lean(),
    ]);

    const activeStudents = students.filter((s) => s.status === 'Active').length;
    const inactiveStudents = students.length - activeStudents;

    const activeTrainers = trainers.filter((t) => t.status === 'Active').length;
    const inactiveTrainers = trainers.length - activeTrainers;

    const activeCourses = courses.filter((c) => c.status === 'Active').length;

    const todayDate = getTodayDateString();
    const todayRecords = attendanceRecords.filter((r) => r.date === todayDate);
    const todayPresentCount = todayRecords.filter((r) => r.status === 'Present').length;
    const todaysAttendancePercent =
      todayRecords.length > 0 ? Math.round((todayPresentCount / todayRecords.length) * 100) : 0;

    const presentCount = attendanceRecords.filter((r) => r.status === 'Present').length;
    const absentCount = attendanceRecords.filter((r) => r.status === 'Absent').length;
    const lateCount = attendanceRecords.filter((r) => r.status === 'Late').length;

    // Group student enrollments by month (Jan = 0 .. Dec = 11)
    const monthlyEnrollments = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < students.length; i += 1) {
      const dateStr = students[i].enrollmentDate || students[i].date;
      if (dateStr) {
        const parsed = new Date(dateStr);
        if (!Number.isNaN(parsed.getTime())) {
          monthlyEnrollments[parsed.getMonth()] += 1;
        }
      }
    }

    return res.json({
      success: true,
      data: {
        totalStudents: students.length,
        activeStudents,
        inactiveStudents,
        totalTrainers: trainers.length,
        activeTrainers,
        inactiveTrainers,
        totalCourses: courses.length,
        activeCourses,
        todaysAttendance: todaysAttendancePercent,
        todayMarkedCount: todayRecords.length,
        todayPresentCount,
        presentCount,
        absentCount,
        lateCount,
        monthlyEnrollments,
        attendanceChart: {
          present: presentCount,
          absent: absentCount,
          late: lateCount,
          total: attendanceRecords.length,
        },
        recentStudents: students.slice(0, 5),
        recentTrainers: trainers.slice(0, 5),
        recentCourses: courses.slice(0, 5),
      },
    });
  } catch (error) {
    console.error('getDashboardStats error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to load dashboard statistics.',
    });
  }
}
