import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      trim: true,
    },
    // Immutable snapshot fields captured at the time attendance is marked
    studentName: {
      type: String,
      required: [true, 'Student name snapshot is required'],
      trim: true,
    },
    courseId: {
      type: String,
      default: null,
    },
    courseName: {
      type: String,
      default: 'Unassigned',
    },
    department: {
      type: String,
      default: 'Unassigned',
    },
    trainerIds: {
      type: [String],
      default: [],
    },
    trainerId: {
      type: String,
      default: null,
    },
    trainerName: {
      type: String,
      default: 'Not Assigned Yet',
    },
    date: {
      type: String,
      required: [true, 'Attendance date is required'],
    },
    status: {
      type: String,
      enum: ['Present', 'Absent', 'Late'],
      required: [true, 'Attendance status is required'],
    },
    initials: {
      type: String,
      default: 'ST',
    },
    avatarStyle: {
      type: String,
      default: 'bg-dark-navy text-on-dark-navy',
    },
  },
  { timestamps: true }
);

// Compound unique index prevents duplicate attendance for the same student on the same date
attendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
