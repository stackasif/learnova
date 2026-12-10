import mongoose from 'mongoose';

const trainerSchema = new mongoose.Schema(
  {
    trainerId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    initials: {
      type: String,
      default: 'TR',
    },
    name: {
      type: String,
      required: [true, 'Trainer name is required'],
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
    departments: {
      type: [String],
      default: [],
    },
    specialization: {
      type: String,
      default: '',
      trim: true,
    },
    joiningDate: {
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

trainerSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret.trainerId;
    return ret;
  },
});

const Trainer = mongoose.model('Trainer', trainerSchema);

export default Trainer;
