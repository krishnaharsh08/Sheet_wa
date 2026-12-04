const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

// Load env vars
dotenv.config();

// Usage: ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='long-random-password' node seedAdmin.js
const createAdmin = async () => {
    const adminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || '';

    if (!adminEmail || adminPassword.length < 12) {
        console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (min 12 characters) before running this script.');
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/sheetwa_clone');
        console.log('MongoDB Connected');

        const existing = await User.findOne({ email: adminEmail });

        if (existing) {
            existing.role = 'admin';
            existing.password = adminPassword;
            await existing.save();
            console.log(`Existing user ${adminEmail} promoted to admin and password reset.`);
        } else {
            await User.create({
                name: 'Admin',
                email: adminEmail,
                password: adminPassword,
                role: 'admin'
            });
            console.log(`Admin user ${adminEmail} created.`);
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

createAdmin();
