import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    initials: {
      type: String,
      default: 'ST',
    },
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    dob: {
      type: String,
      default: '',
    },
    gender: {
      type: String,
      default: '',
    },
    // Stores the Course custom ID (e.g. LRN-CRS-004), or null if Needs Review / Course Removed
    courseId: {
      type: String,
      default: null,
    },
    legacyCourseName: {
      type: String,
      default: null,
    },
    migrationStatus: {
      type: String,
      default: null,
    },
    enrollmentDate: {
      type: String,
      default: '',
    },
    date: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },
    avatarStyle: {
      type: String,
      default: 'bg-dark-navy text-on-dark-navy',
    },
  },
  { timestamps: true }
);

// Include `id` matching `studentId` so existing frontend components work seamlessly
studentSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret.studentId;
    return ret;
  },
});

const Student = mongoose.model('Student', studentSchema);

export default Student;
