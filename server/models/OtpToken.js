const mongoose = require('mongoose');

// One row per email. A row is created even for emails with no account (codeHash stays null),
// so the cooldown and error responses look identical and cannot be used to discover accounts.
const otpTokenSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    codeHash: { type: String, default: null },
    attempts: { type: Number, default: 0 },
    lastSentAt: { type: Date, default: Date.now },
    // MongoDB removes the document automatically once this time passes
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

module.exports = mongoose.model('OtpToken', otpTokenSchema);
