const mongoose = require('mongoose');

const unsubscribeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    number: {
        type: String,
        required: true,
        trim: true
    },
    account: {
        type: String,
        default: 'All Accounts'
    },
    status: {
        type: String,
        default: 'Active'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Unsubscribe', unsubscribeSchema);
