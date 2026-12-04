const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');
const { users } = require('../utils/mockData');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const Joi = require('joi');

const asyncHandler = require('../utils/asyncHandler');

const generateToken = (id) => {
    const expiresIn = process.env.JWT_EXPIRES_IN || '1h';
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn,
    });
};

const useMockMode = () => {
    // Respect explicit env first; fallback to connection state only if undefined
    if (typeof process.env.USE_MOCK !== 'undefined') {
        return process.env.USE_MOCK === 'true';
    }
    return mongoose.connection.readyState !== 1;
};

const registerSchema = Joi.object({
    name: Joi.string().min(2).max(64).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(128).required(),
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(128).required(),
});

exports.registerUser = asyncHandler(async (req, res) => {
    // Validate input
    const { error, value } = registerSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
        return res.status(400).json({ message: 'Validation failed', details: error.details.map(d => d.message) });
    }

    const name = value.name;
    const email = value.email.toLowerCase().trim();
    const password = value.password;

    // Mock Mode (explicit or fallback)
    if (useMockMode()) {
        const userExists = users.find(u => u.email === email);
        if (userExists) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(password, salt);
        const user = { _id: uuidv4(), name, email, password: hashed };
        users.push(user);
        return res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id),
        });
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
        name,
        email,
        password,
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
});

exports.loginUser = asyncHandler(async (req, res) => {
    // Validate input
    const { error, value } = loginSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
        return res.status(400).json({ message: 'Validation failed', details: error.details.map(d => d.message) });
    }

    const email = value.email.toLowerCase().trim();
    const password = value.password;

    // Mock Mode (explicit or fallback)
    if (useMockMode()) {
        const user = users.find(u => u.email === email);
        if (user && (await bcrypt.compare(password, user.password))) {
            return res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id),
            });
        }
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        if (user.isActive === false) {
            return res.status(403).json({ message: 'Account is deactivated. Contact support.' });
        }
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } else {
        res.status(401).json({ message: 'Invalid email or password' });
    }
});


// ---------------------------------------------------------------------------
// Login / password reset with a one-time code sent by email
// ---------------------------------------------------------------------------
const crypto = require('crypto');
const OtpToken = require('../models/OtpToken');
const { sendMail } = require('../utils/mailer');

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

const hashOtp = (email, code) =>
    crypto.createHmac('sha256', process.env.JWT_SECRET).update(`${email}:${code}`).digest('hex');

const otpRequestSchema = Joi.object({ email: Joi.string().email().required() });
const otpVerifySchema = Joi.object({
    email: Joi.string().email().required(),
    otp: Joi.string().pattern(/^\d{6}$/).required(),
    // Optional: lets someone who forgot their password choose a new one in the same step
    newPassword: Joi.string().min(8).max(128).optional(),
});

// @desc    Email a 6-digit login code
// @route   POST /api/auth/otp/request
// @access  Public
exports.requestOtp = asyncHandler(async (req, res) => {
    if (useMockMode()) return res.status(503).json({ message: 'OTP login needs the database to be connected' });

    const { error, value } = otpRequestSchema.validate(req.body, { stripUnknown: true });
    if (error) return res.status(400).json({ message: 'Enter a valid email address' });
    const email = value.email.toLowerCase().trim();

    const existing = await OtpToken.findOne({ email });
    if (existing && Date.now() - existing.lastSentAt.getTime() < OTP_RESEND_MS) {
        const wait = Math.ceil((OTP_RESEND_MS - (Date.now() - existing.lastSentAt.getTime())) / 1000);
        return res.status(429).json({ message: `Please wait ${wait}s before requesting another code` });
    }

    const user = await User.findOne({ email });
    const code = String(crypto.randomInt(100000, 1000000));
    const send = user && user.isActive !== false;

    await OtpToken.findOneAndUpdate(
        { email },
        { codeHash: send ? hashOtp(email, code) : null, attempts: 0, lastSentAt: new Date(), expiresAt: new Date(Date.now() + OTP_TTL_MS) },
        { upsert: true }
    );

    if (send) {
        try {
            await sendMail({
                to: email,
                subject: 'Your SheetWA login code',
                text: `Your SheetWA login code is ${code}.\n\nIt expires in 10 minutes. If you did not request it, you can ignore this email.`,
            });
        } catch (err) {
            console.error('OTP email failed:', err.message);
            await OtpToken.deleteOne({ email });
            return res.status(503).json({ message: 'Could not send the email right now. Please try again later.' });
        }
    }

    // Same answer whether or not the account exists
    res.json({ message: 'If an account exists for this email, a 6-digit code has been sent.' });
});

// @desc    Log in with the emailed code (optionally setting a new password)
// @route   POST /api/auth/otp/verify
// @access  Public
exports.verifyOtp = asyncHandler(async (req, res) => {
    if (useMockMode()) return res.status(503).json({ message: 'OTP login needs the database to be connected' });

    const { error, value } = otpVerifySchema.validate(req.body, { stripUnknown: true });
    if (error) return res.status(400).json({ message: 'Enter the 6-digit code (and a new password of at least 8 characters, if you set one)' });
    const email = value.email.toLowerCase().trim();
    const invalid = () => res.status(400).json({ message: 'Invalid or expired code' });

    const token = await OtpToken.findOne({ email });
    if (!token || !token.codeHash || token.expiresAt < new Date()) return invalid();

    if (token.attempts >= OTP_MAX_ATTEMPTS) {
        await OtpToken.deleteOne({ email });
        return res.status(429).json({ message: 'Too many wrong attempts. Request a new code.' });
    }

    const given = Buffer.from(hashOtp(email, value.otp));
    const expected = Buffer.from(token.codeHash);
    if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
        token.attempts += 1;
        await token.save();
        return invalid();
    }

    // Single use
    await OtpToken.deleteOne({ email });

    const user = await User.findOne({ email });
    if (!user) return invalid();
    if (user.isActive === false) return res.status(403).json({ message: 'Account is deactivated. Contact support.' });

    if (value.newPassword) {
        user.password = value.newPassword; // hashed by the User model's pre-save hook
        await user.save();
    }

    res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
        passwordChanged: Boolean(value.newPassword),
    });
});
