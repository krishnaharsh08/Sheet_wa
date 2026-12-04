const Unsubscribe = require('../models/Unsubscribe');
const mongoose = require('mongoose');

let mockUnsubscribes = [];

// @desc    Get unsubscribe list
// @route   GET /api/unsubscribe
// @access  Private
const getUnsubscribes = async (req, res) => {
    try {
        const useMock = (typeof process.env.USE_MOCK !== 'undefined')
            ? process.env.USE_MOCK === 'true'
            : mongoose.connection.readyState !== 1;

        if (useMock) {
            const userList = mockUnsubscribes.filter(u => u.user === req.user._id.toString());
            return res.json(userList);
        }

        const list = await Unsubscribe.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(list);
    } catch (error) {
        console.error('getUnsubscribes error:', error);
        res.status(500).json({ message: 'Server error fetching unsubscribe list' });
    }
};

// @desc    Add to unsubscribe list
// @route   POST /api/unsubscribe
// @access  Private
const addUnsubscribe = async (req, res) => {
    const { number, account } = req.body;

    if (!number) {
        return res.status(400).json({ message: 'Please provide a number' });
    }

    try {
        const useMock = (typeof process.env.USE_MOCK !== 'undefined')
            ? process.env.USE_MOCK === 'true'
            : mongoose.connection.readyState !== 1;

        if (useMock) {
            const newItem = {
                _id: 'mockunsub' + Date.now(),
                user: req.user._id.toString(),
                number,
                account: account || 'All Accounts',
                status: 'Active',
                createdAt: new Date()
            };
            mockUnsubscribes.push(newItem);
            return res.status(201).json(newItem);
        }

        const item = new Unsubscribe({
            user: req.user._id,
            number,
            account: account || 'All Accounts'
        });

        const savedItem = await item.save();
        res.status(201).json(savedItem);

    } catch (error) {
        console.error('addUnsubscribe error:', error);
        res.status(500).json({ message: 'Server error adding to unsubscribe list' });
    }
};

// @desc    Delete from unsubscribe list
// @route   DELETE /api/unsubscribe/:id
// @access  Private
const deleteUnsubscribe = async (req, res) => {
    try {
        const useMock = (typeof process.env.USE_MOCK !== 'undefined')
            ? process.env.USE_MOCK === 'true'
            : mongoose.connection.readyState !== 1;

        if (useMock) {
            mockUnsubscribes = mockUnsubscribes.filter(u => u._id !== req.params.id);
            return res.json({ message: 'Item removed (mock)' });
        }

        const item = await Unsubscribe.findById(req.params.id);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        if (item.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await Unsubscribe.deleteOne({ _id: req.params.id });
        res.json({ message: 'Item removed' });

    } catch (error) {
        console.error('deleteUnsubscribe error:', error);
        res.status(500).json({ message: 'Server error deleting from unsubscribe list' });
    }
};

module.exports = {
    getUnsubscribes,
    addUnsubscribe,
    deleteUnsubscribe
};
