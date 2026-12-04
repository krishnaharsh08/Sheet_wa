const Contact = require('../models/Contact');
const mongoose = require('mongoose');
let mockContacts = [];

// @desc    Get user contacts
// @route   GET /api/contacts
// @access  Private
const getContacts = async (req, res) => {
    try {
        const useMock = (typeof process.env.USE_MOCK !== 'undefined')
            ? process.env.USE_MOCK === 'true'
            : mongoose.connection.readyState !== 1;

        if (useMock) {
            const userContacts = mockContacts.filter(c => c.user === req.user._id.toString());
            return res.json(userContacts);
        }

        const contacts = await Contact.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(contacts);
    } catch (error) {
        console.error('getContacts error:', error);
        res.status(500).json({ message: 'Server error fetching contacts' });
    }
};

// @desc    Add a contact
// @route   POST /api/contacts
// @access  Private
const addContact = async (req, res) => {
    const { firstName, lastName, countryCode, phone, email } = req.body;

    if (!firstName || !countryCode || !phone) {
        return res.status(400).json({ message: 'Please provide required fields (firstName, countryCode, phone)' });
    }

    try {
        const useMock = (typeof process.env.USE_MOCK !== 'undefined')
            ? process.env.USE_MOCK === 'true'
            : mongoose.connection.readyState !== 1;

        if (useMock) {
            const newContact = {
                _id: 'mockid' + Date.now(),
                user: req.user._id.toString(),
                firstName,
                lastName: lastName || '',
                countryCode,
                phone,
                email: email || '',
                createdAt: new Date()
            };
            mockContacts.push(newContact);
            return res.status(201).json(newContact);
        }

        const contact = new Contact({
            user: req.user._id,
            firstName,
            lastName,
            countryCode,
            phone,
            email
        });

        const createdContact = await contact.save();
        res.status(201).json(createdContact);

    } catch (error) {
        console.error('addContact error:', error);
        res.status(500).json({ message: 'Server error saving contact' });
    }
};

// @desc    Delete a contact
// @route   DELETE /api/contacts/:id
// @access  Private
const deleteContact = async (req, res) => {
    try {
        const useMock = (typeof process.env.USE_MOCK !== 'undefined')
            ? process.env.USE_MOCK === 'true'
            : mongoose.connection.readyState !== 1;

        if (useMock) {
            mockContacts = mockContacts.filter(c => !(c._id === req.params.id && c.user === req.user._id.toString()));
            return res.json({ message: 'Contact removed (mock)' });
        }

        const contact = await Contact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({ message: 'Contact not found' });
        }

        if (contact.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await Contact.deleteOne({ _id: req.params.id });
        res.json({ message: 'Contact removed' });

    } catch (error) {
        console.error('deleteContact error:', error);
        res.status(500).json({ message: 'Server error deleting contact' });
    }
};

// @desc    Add bulk contacts
// @route   POST /api/contacts/bulk
// @access  Private
const addBulkContacts = async (req, res) => {
    const { contacts } = req.body;

    if (!contacts || !Array.isArray(contacts) || contacts.length === 0) {
        return res.status(400).json({ message: 'No contacts provided' });
    }
    if (contacts.length > 5000) {
        return res.status(413).json({ message: 'Too many contacts in one request (max 5000)' });
    }

    try {
        const useMock = (typeof process.env.USE_MOCK !== 'undefined')
            ? process.env.USE_MOCK === 'true'
            : mongoose.connection.readyState !== 1;

        if (useMock) {
            const added = contacts.map(c => ({
                ...c,
                _id: 'mockid' + Math.random().toString(),
                user: req.user._id.toString(),
                createdAt: new Date()
            }));
            mockContacts = [...mockContacts, ...added];
            return res.status(201).json({ message: `${added.length} contacts saved successfully`, addedCount: added.length });
        }

        const contactsToInsert = contacts.map(c => ({
            user: req.user._id,
            firstName: c.firstName,
            lastName: c.lastName || '',
            countryCode: c.countryCode,
            phone: c.phone,
            email: c.email || ''
        })).filter(c => c.firstName && c.countryCode && c.phone);

        if (contactsToInsert.length === 0) {
             return res.status(400).json({ message: 'No valid contacts found in the provided list' });
        }

        await Contact.insertMany(contactsToInsert, { ordered: false });
        res.status(201).json({ message: `${contactsToInsert.length} contacts saved successfully`, addedCount: contactsToInsert.length });

    } catch (error) {
        console.error('addBulkContacts error:', error);
        res.status(500).json({ message: 'Server error saving contacts in bulk' });
    }
};

module.exports = {
    getContacts,
    addContact,
    deleteContact,
    addBulkContacts
};
