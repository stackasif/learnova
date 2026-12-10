import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Course code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      unique: true,
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    // Array of assigned Trainer IDs (empty array = Not Assigned Yet)
    trainerIds: {
      type: [String],
      default: [],
    },
    // Primary trainer ID kept in sync for backward compatibility
    trainerId: {
      type: String,
      default: null,
    },
    duration: {
      type: String,
      required: [true, 'Course duration is required'],
      trim: true,
    },
    fee: {
      type: Number,
      required: [true, 'Course fee is required'],
      min: 0,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },
    iconKey: {
      type: String,
      default: 'book',
    },
  },
  { timestamps: true }
);

courseSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret.courseId;
    return ret;
  },
});

const Course = mongoose.model('Course', courseSchema);

export default Course;
