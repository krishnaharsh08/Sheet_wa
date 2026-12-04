const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const {
    getDashboardStats,
    getAllUsers,
    getUserDetail,
    createUser,
    updateUserStatus,
    setUserPlan,
    deleteUser,
    listPayments,
    exportPayments,
    refundPayment,
    listMessages,
    listAuditLogs
} = require('../controllers/adminController');

// Every admin route requires a logged-in admin
router.use(protect, admin);

router.get('/dashboard', getDashboardStats);

router.get('/users', getAllUsers);
router.post('/users', createUser);
router.get('/users/:id', getUserDetail);
router.put('/users/:id/status', updateUserStatus);
router.put('/users/:id/plan', setUserPlan);
router.delete('/users/:id', deleteUser);

router.get('/payments', listPayments);
router.get('/payments/export', exportPayments); // must stay above /payments/:id routes
router.post('/payments/:id/refund', refundPayment);

router.get('/messages', listMessages);
router.get('/audit', listAuditLogs);

module.exports = router;
