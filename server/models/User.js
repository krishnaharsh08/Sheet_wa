const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user',
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    adminCode: {
        type: String,
        unique: true,
        sparse: true // Allow null for existing users until generated
    },
    plan: {
        type: String,
        enum: ['free', 'basic', 'pro'],
        default: 'free',
    },
    planExpiresAt: {
        type: Date,
        default: null,
    },
    teamAdmin: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    }
});

// Generate Admin Code if not present
userSchema.pre('save', async function () {
    if (this.isNew && !this.adminCode) {
        // Random 6-digit code; retry on collision since adminCode has a unique index
        for (let i = 0; i < 10; i++) {
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            const taken = await this.constructor.exists({ adminCode: code });
            if (!taken) {
                this.adminCode = code;
                return;
            }
        }
        throw new Error('Could not generate a unique admin code');
    }
});

// Encrypt password before saving
userSchema.pre('save', async function () {
    // Normalize email for consistency and uniqueness
    if (this.isModified('email') && typeof this.email === 'string') {
        this.email = this.email.toLowerCase().trim();
    }
    if (!this.isModified('password')) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
