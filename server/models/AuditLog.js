const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    adminEmail: { type: String, required: true }, // kept so the log survives admin deletion
    action: { type: String, required: true }, // e.g. user.deactivate, payment.refund
    targetType: { type: String }, // 'user' | 'payment'
    targetId: { type: String },
    targetLabel: { type: String }, // human readable, e.g. the user's email
    details: { type: mongoose.Schema.Types.Mixed },
    ip: { type: String },
    createdAt: { type: Date, default: Date.now, index: true },
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
