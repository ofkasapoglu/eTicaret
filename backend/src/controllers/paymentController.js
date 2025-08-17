const { PrismaClient } = require('@prisma/client');
const { successResponse, errorResponse } = require('../utils/response');

const prisma = new PrismaClient();

// Dummy payment gateway simulation
const processPaymentGateway = async (paymentData) => {
  // Simulate payment processing delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Simulate random success/failure for demo
  const isSuccess = Math.random() > 0.1; // 90% success rate

  if (isSuccess) {
    return {
      success: true,
      transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      message: 'Payment processed successfully'
    };
  } else {
    return {
      success: false,
      message: 'Payment failed. Please try again.'
    };
  }
};

// @desc    Process payment
// @route   POST /api/payments/process
// @access  Private
const processPayment = async (req, res, next) => {
  try {
    const { orderId, paymentMethod, cardDetails } = req.body;

    // Get order
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: req.user.id
      },
      include: {
        payment: true
      }
    });

    if (!order) {
      return errorResponse(res, 'Order not found', 404);
    }

    // Check if order is in correct status
    if (order.status !== 'PENDING') {
      return errorResponse(res, 'Order cannot be paid', 400);
    }

    // Check if payment already exists
    if (order.payment) {
      return errorResponse(res, 'Payment already processed for this order', 400);
    }

    // Validate card details for credit/debit card payments
    if (['CREDIT_CARD', 'DEBIT_CARD'].includes(paymentMethod)) {
      if (!cardDetails || !cardDetails.cardNumber || !cardDetails.expiryMonth || 
          !cardDetails.expiryYear || !cardDetails.cvv || !cardDetails.cardHolderName) {
        return errorResponse(res, 'Card details are required', 400);
      }

      // Basic card number validation (Luhn algorithm would be used in real implementation)
      if (cardDetails.cardNumber.length < 13 || cardDetails.cardNumber.length > 19) {
        return errorResponse(res, 'Invalid card number', 400);
      }
    }

    try {
      // Create payment record
      const payment = await prisma.payment.create({
        data: {
          orderId,
          amount: order.totalAmount,
          method: paymentMethod,
          status: 'PROCESSING'
        }
      });

      // Process payment through gateway
      const gatewayResponse = await processPaymentGateway({
        amount: order.totalAmount,
        method: paymentMethod,
        cardDetails: paymentMethod === 'CASH_ON_DELIVERY' ? null : cardDetails
      });

      // Update payment and order based on gateway response
      if (gatewayResponse.success) {
        await prisma.$transaction(async (tx) => {
          // Update payment
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              status: 'COMPLETED',
              transactionId: gatewayResponse.transactionId,
              gatewayResponse: gatewayResponse
            }
          });

          // Update order status
          await tx.order.update({
            where: { id: orderId },
            data: { status: 'CONFIRMED' }
          });
        });

        const updatedPayment = await prisma.payment.findUnique({
          where: { id: payment.id }
        });

        successResponse(res, { payment: updatedPayment }, 'Payment processed successfully');
      } else {
        // Update payment as failed
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'FAILED',
            gatewayResponse: gatewayResponse
          }
        });

        return errorResponse(res, gatewayResponse.message || 'Payment failed', 400);
      }
    } catch (error) {
      // Update payment as failed if it was created
      if (payment) {
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'FAILED',
            gatewayResponse: { error: error.message }
          }
        });
      }
      throw error;
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment details
// @route   GET /api/payments/:id
// @access  Private
const getPayment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const payment = await prisma.payment.findFirst({
      where: { id },
      include: {
        order: {
          where: { userId: req.user.id },
          select: {
            id: true,
            orderNumber: true,
            totalAmount: true,
            status: true
          }
        }
      }
    });

    if (!payment || !payment.order) {
      return errorResponse(res, 'Payment not found', 404);
    }

    successResponse(res, { payment });
  } catch (error) {
    next(error);
  }
};

// @desc    Refund payment
// @route   POST /api/payments/:id/refund
// @access  Private
const refundPayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const payment = await prisma.payment.findFirst({
      where: { id },
      include: {
        order: {
          where: { userId: req.user.id }
        }
      }
    });

    if (!payment || !payment.order) {
      return errorResponse(res, 'Payment not found', 404);
    }

    if (payment.status !== 'COMPLETED') {
      return errorResponse(res, 'Payment cannot be refunded', 400);
    }

    // In a real implementation, you would:
    // 1. Call the payment gateway's refund API
    // 2. Handle the response
    // 3. Update the payment status accordingly

    // For demo purposes, we'll just update the status
    await prisma.$transaction(async (tx) => {
      // Update payment status
      await tx.payment.update({
        where: { id },
        data: {
          status: 'REFUNDED',
          gatewayResponse: {
            ...payment.gatewayResponse,
            refund: {
              reason,
              refundedAt: new Date().toISOString(),
              refundId: `ref_${Date.now()}`
            }
          }
        }
      });

      // Update order status
      await tx.order.update({
        where: { id: payment.orderId },
        data: { status: 'REFUNDED' }
      });
    });

    successResponse(res, null, 'Payment refunded successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment methods
// @route   GET /api/payments/methods
// @access  Public
const getPaymentMethods = async (req, res, next) => {
  try {
    const paymentMethods = [
      {
        id: 'CREDIT_CARD',
        name: 'Kredi Kartı',
        description: 'Visa, Mastercard, American Express',
        icon: 'credit-card',
        enabled: true
      },
      {
        id: 'DEBIT_CARD',
        name: 'Banka Kartı',
        description: 'Banka kartı ile ödeme',
        icon: 'debit-card',
        enabled: true
      },
      {
        id: 'BANK_TRANSFER',
        name: 'Havale/EFT',
        description: 'Banka havalesi ile ödeme',
        icon: 'bank-transfer',
        enabled: false
      },
      {
        id: 'CASH_ON_DELIVERY',
        name: 'Kapıda Ödeme',
        description: 'Teslimat sırasında nakit ödeme',
        icon: 'cash',
        enabled: true
      }
    ];

    successResponse(res, { paymentMethods });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  processPayment,
  getPayment,
  refundPayment,
  getPaymentMethods
};

