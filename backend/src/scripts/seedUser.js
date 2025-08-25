import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const seedUser = async () => {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI is not defined in .env');

    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    const email = 'admin@example.com';
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log('User already exists:', existingUser);
    } else {
      const passwordHash = await bcrypt.hash('password123', 10);
      const user = await User.create({
        name: 'Admin',
        email,
        passwordHash,
        avatarUrl: '',
      });
      console.log('User created:', user);
    }

    mongoose.connection.close();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error seeding user:', error);
    mongoose.connection.close();
  }
};

seedUser();
