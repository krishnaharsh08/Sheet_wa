const express = require('express');
const router = express.Router();
const {
    getContacts,
    addContact,
    deleteContact,
    addBulkContacts
} = require('../controllers/contactController');
const { protect } = require('../middleware/authMiddleware');

router.route('/bulk')
    .post(protect, addBulkContacts);

router.route('/')
    .get(protect, getContacts)
    .post(protect, addContact);

router.route('/:id')
    .delete(protect, deleteContact);

module.exports = router;
