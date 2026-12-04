const AuditLog = require('../models/AuditLog');

// Records an admin action. Never throws: a failed audit write must not break the action itself.
const audit = async (req, action, { targetType, targetId, targetLabel, details } = {}) => {
    try {
        await AuditLog.create({
            admin: req.user._id,
            adminEmail: req.user.email,
            action,
            targetType,
            targetId: targetId ? String(targetId) : undefined,
            targetLabel,
            details,
            ip: req.ip,
        });
    } catch (err) {
        console.error('audit log failed:', err.message);
    }
};

module.exports = audit;
