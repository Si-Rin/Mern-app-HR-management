// Creates the first administrator, or resets that administrator's password.
// Credentials come from the environment: ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME (optional).
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import connectToDatabase from './db/db.js';

const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = 'Administrator' } = process.env;

try {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
        throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) in .env');
    }
    await connectToDatabase();
    const existing = await User.findOne({ email: ADMIN_EMAIL });
    if (existing && !['admin', 'RH'].includes(existing.role)) {
        throw new Error(`${ADMIN_EMAIL} belongs to a non-admin account; choose another email`);
    }
    const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
    if (existing) {
        existing.set({ password, updatedAt: Date.now() });
        await existing.save();
        console.log('Admin password reset');
    } else {
        await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password, role: 'admin' });
        console.log('Admin created');
    }
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
