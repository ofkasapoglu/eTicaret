const { PrismaClient } = require('@prisma/client');
const { successResponse, errorResponse, paginationResponse } = require('../utils/response');
const { generateOrderNumber } = require('../utils/slug');

const prisma = new PrismaClient();

// @desc    Get user orders
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const whereClause = { userId: req.user.id };
    if (status) {
      whereClause.status = status;
    }

    const [orders, totalOrders] = await Promise.all([
      prisma.order.findMany({
        where: whereClause,
        include: {
          orderItems: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  images: {
                    orderBy: { sortOrder: 'asc' },
                    take: 1
                  }
                }
              }
            }
          },
          shippingAddress: true,
          payment: {
            select: {
              id: true,
              method: true,
              status: true,
              amount: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.order.count({
        where: whereClause
      })
    ]);

    const pagination = {
      page: parseInt(page),
      limit: parseInt(limit),
      total: totalOrders,
      totalPages: Math.ceil(totalOrders / parseInt(limit))
    };

    paginationResponse(res, { orders }, pagination);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                images: {
                  orderBy: { sortOrder: 'asc' },
                  take: 1
                }
              }
            }
          }
        },
        shippingAddress: true,
        payment: true
      }
    });

    if (!order) {
      return errorResponse(res, 'Order not found', 404);
    }

    successResponse(res, { order });
  } catch (error) {
    next(error);
  }
};

// @desc    Create order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
  try {
    const { shippingAddressId, notes } = req.body;

    // Get user's cart items
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: {
        product: true
      }
    });

    if (cartItems.length === 0) {
      return errorResponse(res, 'Cart is empty', 400);
    }

    // Verify shipping address belongs to user
    const shippingAddress = await prisma.address.findFirst({
      where: {
        id: shippingAddressId,
        userId: req.user.id
      }
    });

    if (!shippingAddress) {
      return errorResponse(res, 'Invalid shipping address', 400);
    }

    // Calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const cartItem of cartItems) {
      const product = cartItem.product;

      // Check if product is still available
      if (!product.isActive) {
        return errorResponse(res, `Product ${product.name} is no longer available`, 400);
      }

      // Check stock
      if (product.stock < cartItem.quantity) {
        return errorResponse(res, `Insufficient stock for ${product.name}`, 400);
      }

      const itemTotal = parseFloat(product.price) * cartItem.quantity;
      subtotal += itemTotal;

      orderItems.push({
        productId: product.id,
        quantity: cartItem.quantity,
        price: product.price
      });
    }

    const taxRate = 0.18; // 18% KDV
    const taxAmount = subtotal * taxRate;
    const shippingCost = subtotal > 500 ? 0 : 15; // Free shipping over 500 TL
    const totalAmount = subtotal + taxAmount + shippingCost;

    // Generate order number
    const orderNumber = generateOrderNumber();

    // Create order in transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: req.user.id,
          shippingAddressId,
          totalAmount,
          shippingCost,
          taxAmount,
          notes,
          orderItems: {
            create: orderItems
          }
        },
        include: {
          orderItems: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  images: {
                    orderBy: { sortOrder: 'asc' },
                    take: 1
                  }
                }
              }
            }
          },
          shippingAddress: true
        }
      });

      // Update product stock
      for (const cartItem of cartItems) {
        await tx.product.update({
          where: { id: cartItem.productId },
          data: {
            stock: {
              decrement: cartItem.quantity
            }
          }
        });
      }

      // Clear cart
      await tx.cartItem.deleteMany({
        where: { userId: req.user.id }
      });

      return newOrder;
    });

    successResponse(res, { order }, 'Order created successfully', 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = async (req, res, next) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        orderItems: true,
        payment: true
      }
    });

    if (!order) {
      return errorResponse(res, 'Order not found', 404);
    }

    // Check if order can be cancelled
    if (!['PENDING', 'CONFIRMED'].includes(order.status)) {
      return errorResponse(res, 'Order cannot be cancelled', 400);
    }

    // Update order status and restore stock
    await prisma.$transaction(async (tx) => {
      // Update order status
      await tx.order.update({
        where: { id },
        data: { status: 'CANCELLED' }
      });

      // Restore product stock
      for (const orderItem of order.orderItems) {
        await tx.product.update({
          where: { id: orderItem.productId },
          data: {
            stock: {
              increment: orderItem.quantity
            }
          }
        });
      }

      // Update payment status if exists
      if (order.payment) {
        await tx.payment.update({
          where: { orderId: id },
          data: { status: 'CANCELLED' }
        });
      }
    });

    successResponse(res, null, 'Order cancelled successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOrders,
  getOrderById,
  createOrder,
  cancelOrder
};

