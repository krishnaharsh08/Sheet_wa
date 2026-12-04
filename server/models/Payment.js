const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    plan: { type: String, enum: ['basic', 'pro'], required: true },
    amount: { type: Number, required: true }, // in rupees
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['paid', 'failed', 'refunded'], default: 'paid' },
    // 'dummy' until a real gateway is wired in
    gateway: { type: String, default: 'dummy' },
    transactionId: { type: String, required: true, unique: true },
    createdAt: { type: Date, default: Date.now, index: true },
});

module.exports = mongoose.model('Payment', paymentSchema);
