const express = require('express');
const { body } = require('express-validator');
const {
  getDashboardStats,
  getUsers,
  getOrders,
  updateOrderStatus,
  toggleUserStatus
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// All routes require admin access
router.use(protect);
router.use(authorize('ADMIN'));

// Validation rules
const updateOrderStatusValidation = [
  body('status')
    .isIn(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'])
    .withMessage('Invalid order status')
];

// Routes
router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.get('/orders', getOrders);
router.put('/orders/:id/status', updateOrderStatusValidation, handleValidationErrors, updateOrderStatus);
router.put('/users/:id/toggle-status', toggleUserStatus);

module.exports = router;

