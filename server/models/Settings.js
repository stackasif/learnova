import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    instituteName: {
      type: String,
      default: 'Learnova IT & Skill Development Institute',
      trim: true,
    },
    contactEmail: {
      type: String,
      default: 'admin@learnova.edu',
      trim: true,
    },
    contactPhone: {
      type: String,
      default: '+91 98100 12345',
      trim: true,
    },
    website: {
      type: String,
      default: 'https://learnova.edu',
      trim: true,
    },
    address: {
      type: String,
      default: 'Sector 62, Institutional Area, Noida, India',
      trim: true,
    },
    description: {
      type: String,
      default:
        'Professional IT and Skill Development Training Institute specializing in Web Development, Data & AI, Programming, and Business Training.',
      trim: true,
    },
  },
  { timestamps: true }
);

const Settings = mongoose.model('Settings', settingsSchema);

export default Settings;
