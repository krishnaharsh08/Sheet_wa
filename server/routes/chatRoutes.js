const express = require('express');
const rateLimit = require('express-rate-limit');
const { chat } = require('../controllers/chatController');

const router = express.Router();

// Protects the free AI quota: 30 questions per IP every 15 minutes
const chatLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    message: { message: 'Too many questions. Please wait a few minutes and try again.' },
    standardHeaders: true,
    legacyHeaders: false,
});

router.post('/', chatLimiter, chat);

module.exports = router;
