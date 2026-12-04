const express = require('express');
const rateLimit = require('express-rate-limit');
const { protect } = require('../middleware/authMiddleware');
const { checkout, myPayments } = require('../controllers/paymentController');

const router = express.Router();

const checkoutLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many payment attempts, please try again later' },
});

router.post('/checkout', protect, checkoutLimiter, checkout);
router.get('/my', protect, myPayments);

module.exports = router;
