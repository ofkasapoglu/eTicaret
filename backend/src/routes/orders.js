const express = require('express');
const { body } = require('express-validator');
const {
  getOrders,
  getOrderById,
  createOrder,
  cancelOrder
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// All routes are protected
router.use(protect);

// Validation rules
const createOrderValidation = [
  body('shippingAddressId')
    .isString()
    .withMessage('Shipping address ID is required'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes must not exceed 500 characters')
];

// Routes
router.get('/', getOrders);
router.get('/:id', getOrderById);
router.post('/', createOrderValidation, handleValidationErrors, createOrder);
router.put('/:id/cancel', cancelOrder);

module.exports = router;

