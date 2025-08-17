const express = require('express');
const { body } = require('express-validator');
const {
  processPayment,
  getPayment,
  refundPayment,
  getPaymentMethods
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Validation rules
const processPaymentValidation = [
  body('orderId')
    .isString()
    .withMessage('Order ID is required'),
  body('paymentMethod')
    .isIn(['CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER', 'CASH_ON_DELIVERY'])
    .withMessage('Invalid payment method'),
  body('cardDetails.cardNumber')
    .if(body('paymentMethod').isIn(['CREDIT_CARD', 'DEBIT_CARD']))
    .isLength({ min: 13, max: 19 })
    .withMessage('Card number must be between 13 and 19 digits'),
  body('cardDetails.expiryMonth')
    .if(body('paymentMethod').isIn(['CREDIT_CARD', 'DEBIT_CARD']))
    .isInt({ min: 1, max: 12 })
    .withMessage('Expiry month must be between 1 and 12'),
  body('cardDetails.expiryYear')
    .if(body('paymentMethod').isIn(['CREDIT_CARD', 'DEBIT_CARD']))
    .isInt({ min: new Date().getFullYear(), max: new Date().getFullYear() + 20 })
    .withMessage('Invalid expiry year'),
  body('cardDetails.cvv')
    .if(body('paymentMethod').isIn(['CREDIT_CARD', 'DEBIT_CARD']))
    .isLength({ min: 3, max: 4 })
    .withMessage('CVV must be 3 or 4 digits'),
  body('cardDetails.cardHolderName')
    .if(body('paymentMethod').isIn(['CREDIT_CARD', 'DEBIT_CARD']))
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Card holder name must be between 2 and 100 characters')
];

const refundValidation = [
  body('reason')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Refund reason must be between 5 and 500 characters')
];

// Public routes
router.get('/methods', getPaymentMethods);

// Protected routes
router.post('/process', protect, processPaymentValidation, handleValidationErrors, processPayment);
router.get('/:id', protect, getPayment);
router.post('/:id/refund', protect, refundValidation, handleValidationErrors, refundPayment);

module.exports = router;

