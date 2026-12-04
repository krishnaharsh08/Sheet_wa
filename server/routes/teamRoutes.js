const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');

// Admin codes are short, so slow down guessing
const joinLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many attempts, please try again later' },
});
const { protect } = require('../middleware/authMiddleware');
const {
    getTeamMembers,
    joinTeam,
    leaveTeam,
    getTeamStatus
} = require('../controllers/teamController');

router.get('/members', protect, getTeamMembers);
router.post('/join', protect, joinLimiter, joinTeam);
router.post('/leave', protect, leaveTeam);
router.get('/status', protect, getTeamStatus);

module.exports = router;
