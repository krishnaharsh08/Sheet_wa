const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get Team Members (Users who joined my team)
// @route   GET /api/team/members
// @access  Private
exports.getTeamMembers = asyncHandler(async (req, res) => {
    const members = await User.find({ teamAdmin: req.user._id }).select('-password');
    res.json(members);
});

// @desc    Join a Team via Admin Code
// @route   POST /api/team/join
// @access  Private
exports.joinTeam = asyncHandler(async (req, res) => {
    const { adminCode } = req.body;

    // Must be a plain string: an object like {"$ne": null} would otherwise match any admin
    if (typeof adminCode !== 'string' || !adminCode.trim()) {
        return res.status(400).json({ message: 'Please provide an admin code' });
    }

    const adminUser = await User.findOne({ adminCode: adminCode.trim() });

    if (!adminUser) {
        return res.status(404).json({ message: 'Invalid admin code' });
    }

    if (String(adminUser._id) === String(req.user._id)) {
        return res.status(400).json({ message: 'You cannot join your own team' });
    }

    const user = await User.findById(req.user._id);
    user.teamAdmin = adminUser._id;
    await user.save();

    res.json({ message: `Successfully joined ${adminUser.name}'s team` });
});

// @desc    Leave current team
// @route   POST /api/team/leave
// @access  Private
exports.leaveTeam = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    user.teamAdmin = null;
    await user.save();
    res.json({ message: 'Successfully left the team' });
});

// @desc    Get current user's team status and admin code
// @route   GET /api/team/status
// @access  Private
exports.getTeamStatus = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate('teamAdmin', 'name email');
    res.json({
        adminCode: user.adminCode,
        teamAdmin: user.teamAdmin,
        isMember: !!user.teamAdmin
    });
});
