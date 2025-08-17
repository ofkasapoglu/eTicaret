const express = require('express');
const { body } = require('express-validator');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  getCartCount
} = require('../controllers/cartController');
const { protect } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// All routes are protected
router.use(protect);

// Validation rules
const addToCartValidation = [
  body('productId')
    .isString()
    .withMessage('Product ID is required'),
  body('quantity')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Quantity must be between 1 and 100')
];

const updateCartValidation = [
  body('quantity')
    .isInt({ min: 1, max: 100 })
    .withMessage('Quantity must be between 1 and 100')
];

// Routes
router.get('/', getCart);
router.get('/count', getCartCount);
router.post('/add', addToCartValidation, handleValidationErrors, addToCart);
router.put('/update/:id', updateCartValidation, handleValidationErrors, updateCartItem);
router.delete('/remove/:id', removeFromCart);
router.delete('/clear', clearCart);

module.exports = router;

