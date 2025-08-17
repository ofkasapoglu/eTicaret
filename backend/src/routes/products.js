const express = require('express');
const { body } = require('express-validator');
const {
  getProducts,
  getProductBySlug,
  getFeaturedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductImage
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Validation rules
const productValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Product name must be between 2 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description must not exceed 2000 characters'),
  body('categoryId')
    .isString()
    .withMessage('Category ID is required'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('comparePrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Compare price must be a positive number'),
  body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
  body('weight')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Weight must be a positive number'),
  body('dimensions')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Dimensions must not exceed 100 characters'),
  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('isFeatured must be a boolean value'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean value'),
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  body('images.*.url')
    .optional()
    .isURL()
    .withMessage('Image URL must be valid'),
  body('images.*.altText')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Image alt text must not exceed 200 characters')
];

const imageValidation = [
  body('url')
    .isURL()
    .withMessage('Image URL is required and must be valid'),
  body('altText')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Alt text must not exceed 200 characters')
];

// Public routes
router.get('/featured', getFeaturedProducts);
router.get('/', getProducts);
router.get('/:slug', getProductBySlug);

// Admin routes
router.post('/', protect, authorize('ADMIN'), productValidation, handleValidationErrors, createProduct);
router.put('/:id', protect, authorize('ADMIN'), productValidation, handleValidationErrors, updateProduct);
router.delete('/:id', protect, authorize('ADMIN'), deleteProduct);
router.post('/:id/images', protect, authorize('ADMIN'), imageValidation, handleValidationErrors, addProductImage);

module.exports = router;

