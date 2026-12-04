const express = require('express');
const router = express.Router();
const {
    getUnsubscribes,
    addUnsubscribe,
    deleteUnsubscribe
} = require('../controllers/unsubscribeController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getUnsubscribes)
    .post(protect, addUnsubscribe);

router.route('/:id')
    .delete(protect, deleteUnsubscribe);

module.exports = router;
