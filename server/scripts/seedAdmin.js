import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import Admin from '../models/Admin.js';

dotenv.config();

// Create the initial admin account using ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD from .env
async function seedAdmin() {
  try {
    const name = (process.env.ADMIN_NAME || 'Learnova Admin').trim();
    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || '';

    if (!email || !password || password === 'CHANGE_THIS_PASSWORD') {
      throw new Error(
        'Please set a valid ADMIN_EMAIL and ADMIN_PASSWORD in server/.env before seeding admin.'
      );
    }

    await connectDatabase();

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      console.log(`Admin already exists: ${existingAdmin.email}`);
      await mongoose.disconnect();
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const createdAdmin = await Admin.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin',
    });

    console.log(`Admin seeded successfully: ${createdAdmin.email}`);
    await mongoose.disconnect();
  } catch (error) {
    console.error('Admin seed failed:', error.message);
    process.exit(1);
  }
}

seedAdmin();
