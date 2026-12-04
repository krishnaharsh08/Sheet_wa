const crypto = require('crypto');
const Joi = require('joi');
const User = require('../models/User');
const Payment = require('../models/Payment');
const asyncHandler = require('../utils/asyncHandler');

// Prices live on the server so the client can never choose its own amount
// Per-month price by billing duration (months), matching the pricing page
const PLANS = {
    basic: { name: 'Basic', perMonth: { 1: 499, 12: 449, 24: 399 } },
    pro: { name: 'Pro', perMonth: { 1: 999, 12: 899, 24: 799 } },
};
const DAYS_PER_MONTH = 30;

const checkoutSchema = Joi.object({
    plan: Joi.string().valid(...Object.keys(PLANS)).required(),
    months: Joi.number().valid(1, 12, 24).default(1),
    // Dummy gateway: the card number is only checked for shape and never stored
    cardNumber: Joi.string().pattern(/^[\d\s]{12,23}$/).required(),
});

// @desc    Dummy checkout: always succeeds unless the test card 4000 0000 0000 0002 is used
// @route   POST /api/payments/checkout
// @access  Private
exports.checkout = asyncHandler(async (req, res) => {
    const { error, value } = checkoutSchema.validate(req.body, { stripUnknown: true });
    if (error) return res.status(400).json({ message: 'Invalid plan or card details' });

    const plan = PLANS[value.plan];
    const amount = plan.perMonth[value.months] * value.months;
    const declined = value.cardNumber.replace(/\s/g, '') === '4000000000000002';

    const payment = await Payment.create({
        user: req.user._id,
        plan: value.plan,
        amount,
        status: declined ? 'failed' : 'paid',
        transactionId: 'DUMMY-' + crypto.randomBytes(8).toString('hex').toUpperCase(),
    });

    if (declined) {
        return res.status(402).json({ message: 'Card declined (test card)' });
    }

    // Extend from the current expiry if the plan is still running
    const user = await User.findById(req.user._id);
    const base = user.planExpiresAt && user.planExpiresAt > new Date() ? user.planExpiresAt : new Date();
    user.plan = value.plan;
    user.planExpiresAt = new Date(base.getTime() + value.months * DAYS_PER_MONTH * 24 * 60 * 60 * 1000);
    await user.save();

    res.status(201).json({
        message: `${plan.name} plan activated`,
        payment: {
            _id: payment._id,
            plan: payment.plan,
            amount: payment.amount,
            transactionId: payment.transactionId,
            createdAt: payment.createdAt,
        },
        planExpiresAt: user.planExpiresAt,
    });
});

// @desc    Current user's payment history
// @route   GET /api/payments/my
// @access  Private
exports.myPayments = asyncHandler(async (req, res) => {
    const payments = await Payment.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100);
    res.json(payments);
});
