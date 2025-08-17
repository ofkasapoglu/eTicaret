const { PrismaClient } = require('@prisma/client');
const { successResponse, errorResponse } = require('../utils/response');

const prisma = new PrismaClient();

// @desc    Get cart items
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res, next) => {
  try {
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: {
        product: {
          include: {
            images: {
              orderBy: { sortOrder: 'asc' },
              take: 1
            },
            category: {
              select: {
                id: true,
                name: true,
                slug: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Calculate cart summary
    let totalItems = 0;
    let subtotal = 0;

    cartItems.forEach(item => {
      if (item.product.isActive && item.product.stock > 0) {
        totalItems += item.quantity;
        subtotal += parseFloat(item.product.price) * item.quantity;
      }
    });

    const taxRate = 0.18; // 18% KDV
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    const summary = {
      totalItems,
      subtotal: parseFloat(subtotal.toFixed(2)),
      tax: parseFloat(tax.toFixed(2)),
      total: parseFloat(total.toFixed(2))
    };

    successResponse(res, { cartItems, summary });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;

    // Check if product exists and is active
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return errorResponse(res, 'Product not found', 404);
    }

    if (!product.isActive) {
      return errorResponse(res, 'Product is not available', 400);
    }

    if (product.stock < quantity) {
      return errorResponse(res, 'Insufficient stock', 400);
    }

    // Check if item already exists in cart
    const existingCartItem = await prisma.cartItem.findUnique({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId
        }
      }
    });

    let cartItem;

    if (existingCartItem) {
      // Update quantity
      const newQuantity = existingCartItem.quantity + quantity;
      
      if (product.stock < newQuantity) {
        return errorResponse(res, 'Insufficient stock', 400);
      }

      cartItem = await prisma.cartItem.update({
        where: { id: existingCartItem.id },
        data: { quantity: newQuantity },
        include: {
          product: {
            include: {
              images: {
                orderBy: { sortOrder: 'asc' },
                take: 1
              }
            }
          }
        }
      });
    } else {
      // Create new cart item
      cartItem = await prisma.cartItem.create({
        data: {
          userId: req.user.id,
          productId,
          quantity
        },
        include: {
          product: {
            include: {
              images: {
                orderBy: { sortOrder: 'asc' },
                take: 1
              }
            }
          }
        }
      });
    }

    successResponse(res, { cartItem }, 'Product added to cart successfully', 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/update/:id
// @access  Private
const updateCartItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    // Check if cart item belongs to user
    const existingCartItem = await prisma.cartItem.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        product: true
      }
    });

    if (!existingCartItem) {
      return errorResponse(res, 'Cart item not found', 404);
    }

    // Check stock availability
    if (existingCartItem.product.stock < quantity) {
      return errorResponse(res, 'Insufficient stock', 400);
    }

    const cartItem = await prisma.cartItem.update({
      where: { id },
      data: { quantity },
      include: {
        product: {
          include: {
            images: {
              orderBy: { sortOrder: 'asc' },
              take: 1
            }
          }
        }
      }
    });

    successResponse(res, { cartItem }, 'Cart item updated successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove/:id
// @access  Private
const removeFromCart = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if cart item belongs to user
    const existingCartItem = await prisma.cartItem.findFirst({
      where: {
        id,
        userId: req.user.id
      }
    });

    if (!existingCartItem) {
      return errorResponse(res, 'Cart item not found', 404);
    }

    await prisma.cartItem.delete({
      where: { id }
    });

    successResponse(res, null, 'Item removed from cart successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart/clear
// @access  Private
const clearCart = async (req, res, next) => {
  try {
    await prisma.cartItem.deleteMany({
      where: { userId: req.user.id }
    });

    successResponse(res, null, 'Cart cleared successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get cart item count
// @route   GET /api/cart/count
// @access  Private
const getCartCount = async (req, res, next) => {
  try {
    const count = await prisma.cartItem.aggregate({
      where: { userId: req.user.id },
      _sum: {
        quantity: true
      }
    });

    successResponse(res, { count: count._sum.quantity || 0 });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  getCartCount
};

