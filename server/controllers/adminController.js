const mongoose = require('mongoose');
const User = require('../models/User');
const UsageLog = require('../models/UsageLog');
const Payment = require('../models/Payment');
const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');
const audit = require('../utils/audit');
const Joi = require('joi');

const DAY_MS = 24 * 60 * 60 * 1000;

// The extension logs sends as UsageLog rows; these are the actions that count as a message
const MESSAGE_ACTIONS = ['extension_send', 'send_message'];
const SENT_STATUSES = ['sent', 'success'];

const createUserSchema = Joi.object({
    name: Joi.string().min(2).max(64).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(128).required()
});

const planSchema = Joi.object({
    plan: Joi.string().valid('free', 'basic', 'pro').required(),
    days: Joi.number().integer().min(1).max(3650).when('plan', { is: 'free', then: Joi.optional(), otherwise: Joi.required() })
});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);
const pageOf = (req) => Math.max(1, parseInt(req.query.pageNumber, 10) || 1);

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
    const now = new Date();
    const days = [7, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 7;
    const rangeStart = new Date(now.getTime() - days * DAY_MS);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * DAY_MS);
    const messageMatch = { action: { $in: MESSAGE_ACTIONS } };
    const perDay = (field) => ({ $dateToString: { format: '%Y-%m-%d', date: field } });

    const [
        totalUsers, activeUsers, deactivatedUsers,
        totalMessages, failedMessages, sentMessages, dailyUsage,
        totals, last30, payingUsers, recentPayments,
        revenueDaily, signupsDaily, planSplit, failedDaily
    ] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ isActive: true }),
        User.countDocuments({ isActive: false }),
        UsageLog.countDocuments(messageMatch),
        UsageLog.countDocuments({ ...messageMatch, status: 'failed' }),
        UsageLog.countDocuments({ ...messageMatch, status: { $in: SENT_STATUSES } }),
        UsageLog.aggregate([
            { $match: { ...messageMatch, createdAt: { $gte: rangeStart } } },
            { $group: { _id: perDay('$createdAt'), count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
        ]),
        // Revenue counts successful payments only (refunded ones are excluded)
        Payment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
        Payment.aggregate([
            { $match: { status: 'paid', createdAt: { $gte: thirtyDaysAgo } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]),
        User.countDocuments({ plan: { $ne: 'free' }, planExpiresAt: { $gt: now } }),
        Payment.find({ status: 'paid' }).sort({ createdAt: -1 }).limit(10).populate('user', 'name email'),
        Payment.aggregate([
            { $match: { status: 'paid', createdAt: { $gte: rangeStart } } },
            { $group: { _id: perDay('$createdAt'), total: { $sum: '$amount' }, count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
        ]),
        User.aggregate([
            { $match: { createdAt: { $gte: rangeStart } } },
            { $group: { _id: perDay('$createdAt'), count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
        ]),
        User.aggregate([
            { $match: { plan: { $ne: 'free' }, planExpiresAt: { $gt: now } } },
            { $group: { _id: '$plan', count: { $sum: 1 } } }
        ]),
        UsageLog.aggregate([
            { $match: { ...messageMatch, status: 'failed', createdAt: { $gte: rangeStart } } },
            { $group: { _id: perDay('$createdAt'), count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
        ])
    ]);

    const planCounts = Object.fromEntries(planSplit.map(p => [p._id, p.count]));

    res.json({
        days,
        revenueDaily,
        signupsDaily,
        failedDaily,
        plans: {
            free: Math.max(0, totalUsers - payingUsers),
            basic: planCounts.basic || 0,
            pro: planCounts.pro || 0
        },
        revenue: {
            totalEarnings: totals[0]?.total || 0,
            totalPayments: totals[0]?.count || 0,
            last30Days: last30[0]?.total || 0,
            payingUsers,
            recentPayments
        },
        users: { total: totalUsers, active: activeUsers, deactivated: deactivatedUsers },
        messages: { total: totalMessages, sent: sentMessages, failed: failedMessages },
        dailyUsage
    });
});

// @desc    Get users (search + filters)
// @route   GET /api/admin/users?pageNumber&search&status&plan&role
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
    const pageSize = 10;
    const page = pageOf(req);
    const { search, status, plan, role } = req.query;
    const query = {};

    if (typeof search === 'string' && search.trim()) {
        const rx = new RegExp(escapeRegex(search.trim()), 'i');
        query.$or = [{ name: rx }, { email: rx }];
    }
    if (status === 'active') query.isActive = true;
    if (status === 'suspended') query.isActive = false;
    if (role === 'admin' || role === 'user') query.role = role;

    const now = new Date();
    if (plan === 'paid') {
        query.plan = { $ne: 'free' };
        query.planExpiresAt = { $gt: now };
    } else if (plan === 'free') {
        // Never subscribed, or the subscription has lapsed
        query.$and = [...(query.$and || []), { $or: [{ plan: 'free' }, { planExpiresAt: null }, { planExpiresAt: { $lte: now } }] }];
    } else if (plan === 'basic' || plan === 'pro') {
        query.plan = plan;
        query.planExpiresAt = { $gt: now };
    }

    const [count, users] = await Promise.all([
        User.countDocuments(query),
        User.find(query).select('-password').sort({ createdAt: -1 }).limit(pageSize).skip(pageSize * (page - 1))
    ]);

    res.json({ users, page, pages: Math.ceil(count / pageSize), total: count });
});

// @desc    One user with payments, usage and team info
// @route   GET /api/admin/users/:id
// @access  Private/Admin
const getUserDetail = asyncHandler(async (req, res) => {
    if (!isValidId(req.params.id)) return res.status(404).json({ message: 'User not found' });

    const user = await User.findById(req.params.id).select('-password').populate('teamAdmin', 'name email');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const messageMatch = { user: user._id, action: { $in: MESSAGE_ACTIONS } };
    const [payments, sent, failed, teamMembers] = await Promise.all([
        Payment.find({ user: user._id }).sort({ createdAt: -1 }).limit(20),
        UsageLog.countDocuments({ ...messageMatch, status: { $in: SENT_STATUSES } }),
        UsageLog.countDocuments({ ...messageMatch, status: 'failed' }),
        User.countDocuments({ teamAdmin: user._id })
    ]);

    res.json({ user, payments, usage: { sent, failed }, teamMembers });
});

// @desc    Create a user
// @route   POST /api/admin/users
// @access  Private/Admin
const createUser = asyncHandler(async (req, res) => {
    const { error, value } = createUserSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
        return res.status(400).json({ message: 'Validation failed', details: error.details.map(d => d.message) });
    }

    const email = value.email.toLowerCase().trim();
    if (await User.findOne({ email })) {
        return res.status(409).json({ message: 'A user with this email already exists' });
    }

    const user = await User.create({ name: value.name.trim(), email, password: value.password, role: 'user' });
    await audit(req, 'user.create', { targetType: 'user', targetId: user._id, targetLabel: user.email });

    res.status(201).json({
        user: { _id: user._id, name: user.name, email: user.email, role: user.role, isActive: user.isActive, createdAt: user.createdAt }
    });
});

// @desc    Update user status (suspend/activate)
// @route   PUT /api/admin/users/:id/status
// @access  Private/Admin
const updateUserStatus = asyncHandler(async (req, res) => {
    if (typeof req.body.isActive !== 'boolean') {
        return res.status(400).json({ message: 'isActive must be a boolean' });
    }
    if (String(req.params.id) === String(req.user._id)) {
        return res.status(400).json({ message: 'You cannot change your own status' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isActive = req.body.isActive;
    await user.save();
    await audit(req, user.isActive ? 'user.activate' : 'user.deactivate', { targetType: 'user', targetId: user._id, targetLabel: user.email });
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
});

// @desc    Grant, change or cancel a user's plan
// @route   PUT /api/admin/users/:id/plan
// @access  Private/Admin
const setUserPlan = asyncHandler(async (req, res) => {
    const { error, value } = planSchema.validate(req.body, { stripUnknown: true });
    if (error) return res.status(400).json({ message: 'Provide plan (free, basic, pro) and days (1-3650) for paid plans' });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const before = { plan: user.plan, planExpiresAt: user.planExpiresAt };
    user.plan = value.plan;
    user.planExpiresAt = value.plan === 'free' ? null : new Date(Date.now() + value.days * DAY_MS);
    await user.save();

    await audit(req, 'user.plan', {
        targetType: 'user', targetId: user._id, targetLabel: user.email,
        details: { before, after: { plan: user.plan, planExpiresAt: user.planExpiresAt } }
    });
    res.json({ plan: user.plan, planExpiresAt: user.planExpiresAt });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
    if (String(req.params.id) === String(req.user._id)) {
        return res.status(400).json({ message: 'You cannot delete your own account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await user.deleteOne();
    // Payments are kept on purpose so revenue history stays intact
    await audit(req, 'user.delete', { targetType: 'user', targetId: user._id, targetLabel: user.email });
    res.json({ message: 'User removed' });
});

// Builds a Payment query from ?status&plan&from&to&search
const buildPaymentQuery = async (q) => {
    const query = {};
    if (['paid', 'failed', 'refunded'].includes(q.status)) query.status = q.status;
    if (['basic', 'pro'].includes(q.plan)) query.plan = q.plan;

    const range = {};
    if (q.from && !isNaN(new Date(q.from))) range.$gte = new Date(q.from);
    if (q.to && !isNaN(new Date(q.to))) range.$lte = new Date(new Date(q.to).getTime() + DAY_MS - 1);
    if (Object.keys(range).length) query.createdAt = range;

    if (typeof q.search === 'string' && q.search.trim()) {
        const rx = new RegExp(escapeRegex(q.search.trim()), 'i');
        const users = await User.find({ $or: [{ email: rx }, { name: rx }] }).select('_id').limit(500);
        query.$or = [{ user: { $in: users.map(u => u._id) } }, { transactionId: rx }];
    }
    return query;
};

// @desc    List payments (filters + pagination)
// @route   GET /api/admin/payments
// @access  Private/Admin
const listPayments = asyncHandler(async (req, res) => {
    const pageSize = 20;
    const page = pageOf(req);
    const query = await buildPaymentQuery(req.query);

    const [count, payments, sum] = await Promise.all([
        Payment.countDocuments(query),
        Payment.find(query).sort({ createdAt: -1 }).limit(pageSize).skip(pageSize * (page - 1)).populate('user', 'name email'),
        Payment.aggregate([{ $match: { ...query, status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }])
    ]);

    res.json({ payments, page, pages: Math.ceil(count / pageSize), total: count, paidTotal: sum[0]?.total || 0 });
});

// CSV cells starting with = + - @ are executed as formulas by Excel, so neutralise them
const csvCell = (v) => {
    let s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
};

// @desc    Export payments as CSV (same filters as the list, max 5000 rows)
// @route   GET /api/admin/payments/export
// @access  Private/Admin
const exportPayments = asyncHandler(async (req, res) => {
    const query = await buildPaymentQuery(req.query);
    const payments = await Payment.find(query).sort({ createdAt: -1 }).limit(5000).populate('user', 'name email');

    const rows = [['Transaction ID', 'Date', 'User', 'Email', 'Plan', 'Amount', 'Currency', 'Status', 'Gateway']];
    for (const p of payments) {
        rows.push([p.transactionId, p.createdAt.toISOString(), p.user?.name, p.user?.email, p.plan, p.amount, p.currency, p.status, p.gateway]);
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="payments.csv"');
    res.send(rows.map(r => r.map(csvCell).join(',')).join('\n'));
});

// @desc    Refund a payment (bookkeeping only; the dummy gateway moves no money)
// @route   POST /api/admin/payments/:id/refund
// @access  Private/Admin
const refundPayment = asyncHandler(async (req, res) => {
    if (!isValidId(req.params.id)) return res.status(404).json({ message: 'Payment not found' });

    const payment = await Payment.findById(req.params.id).populate('user', 'email');
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    if (payment.status !== 'paid') {
        return res.status(400).json({ message: `Only paid payments can be refunded (this one is ${payment.status})` });
    }

    payment.status = 'refunded';
    await payment.save();

    const revokePlan = req.body.revokePlan === true;
    if (revokePlan && payment.user) {
        await User.updateOne({ _id: payment.user._id }, { $set: { plan: 'free', planExpiresAt: null } });
    }

    await audit(req, 'payment.refund', {
        targetType: 'payment', targetId: payment._id, targetLabel: payment.transactionId,
        details: { amount: payment.amount, user: payment.user?.email, revokePlan }
    });
    res.json({ message: 'Payment refunded', revokedPlan: revokePlan });
});

// @desc    Message monitoring (extension send logs)
// @route   GET /api/admin/messages?status&search&pageNumber
// @access  Private/Admin
const listMessages = asyncHandler(async (req, res) => {
    const pageSize = 25;
    const page = pageOf(req);
    const { status, search } = req.query;
    const query = { action: { $in: MESSAGE_ACTIONS } };

    if (status === 'sent') query.status = { $in: SENT_STATUSES };
    else if (['failed', 'opened'].includes(status)) query.status = status;

    if (typeof search === 'string' && search.trim()) {
        const rx = new RegExp(escapeRegex(search.trim()), 'i');
        const users = await User.find({ $or: [{ email: rx }, { name: rx }] }).select('_id').limit(500);
        query.$or = [{ recipient: rx }, { user: { $in: users.map(u => u._id) } }];
    }

    const [count, messages] = await Promise.all([
        UsageLog.countDocuments(query),
        UsageLog.find(query).sort({ createdAt: -1 }).limit(pageSize).skip(pageSize * (page - 1)).populate('user', 'name email')
    ]);

    res.json({ messages, page, pages: Math.ceil(count / pageSize), total: count });
});

// @desc    Audit log of admin actions
// @route   GET /api/admin/audit
// @access  Private/Admin
const listAuditLogs = asyncHandler(async (req, res) => {
    const pageSize = 30;
    const page = pageOf(req);
    const query = {};
    if (typeof req.query.action === 'string' && req.query.action.trim()) query.action = req.query.action.trim();

    const [count, logs] = await Promise.all([
        AuditLog.countDocuments(query),
        AuditLog.find(query).sort({ createdAt: -1 }).limit(pageSize).skip(pageSize * (page - 1))
    ]);
    res.json({ logs, page, pages: Math.ceil(count / pageSize), total: count });
});

module.exports = {
    getDashboardStats,
    getAllUsers,
    getUserDetail,
    createUser,
    updateUserStatus,
    setUserPlan,
    deleteUser,
    listPayments,
    exportPayments,
    refundPayment,
    listMessages,
    listAuditLogs
};
