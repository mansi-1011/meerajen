import crypto from 'crypto';
import { Request, Response } from 'express';
import Razorpay from 'razorpay';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth.middleware';
import { fulfillOrderAfterPayment } from '../utils/fulfillOrder';

const prisma = new PrismaClient();

function getRazorpay(): Razorpay | null {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) return null;
  return new Razorpay({ key_id, key_secret });
}

export const getPaymentConfig = async (_req: Request, res: Response): Promise<void> => {
  const rzp = getRazorpay();
  res.status(200).json({
    mode: rzp ? 'razorpay' : 'demo',
    keyId: process.env.RAZORPAY_KEY_ID || null,
  });
};

export const createRazorpayOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  const customerId = req.user?.userId;
  if (!customerId || req.user?.role !== 'CUSTOMER') {
    res.status(403).json({ message: 'Customer account required' });
    return;
  }

  const rzp = getRazorpay();
  if (!rzp) {
    res.status(503).json({ message: 'Razorpay is not configured on the server' });
    return;
  }

  const internalOrderId = parseInt(req.body?.orderId, 10);
  if (Number.isNaN(internalOrderId)) {
    res.status(400).json({ message: 'Invalid order id' });
    return;
  }

  try {
    const order = await prisma.order.findFirst({
      where: { id: internalOrderId, customerId, status: 'PENDING' },
    });

    if (!order) {
      res.status(404).json({ message: 'Pending order not found' });
      return;
    }

    const amountPaise = Math.round(order.totalAmount * 100);
    if (amountPaise < 100) {
      res.status(400).json({ message: 'Order total must be at least ₹1' });
      return;
    }

    const receipt = order.orderNumber.replace(/[^a-zA-Z0-9]/g, '').slice(0, 40) || `ORD${order.id}`;

    const rzpOrder = await rzp.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes: {
        internalOrderId: String(order.id),
        orderNumber: order.orderNumber,
      },
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { razorpayOrderId: rzpOrder.id },
    });

    res.status(200).json({
      razorpayOrderId: rzpOrder.id,
      amount: amountPaise,
      currency: rzpOrder.currency || 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
      internalOrderId: order.id,
    });
  } catch (err: any) {
    res.status(500).json({
      message: err?.message || 'Failed to create Razorpay order',
    });
  }
};

export const verifyRazorpayPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  const customerId = req.user?.userId;
  if (!customerId || req.user?.role !== 'CUSTOMER') {
    res.status(403).json({ message: 'Customer account required' });
    return;
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    res.status(503).json({ message: 'Razorpay is not configured' });
    return;
  }

  const {
    orderId: internalOrderIdRaw,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body || {};

  const internalOrderId = parseInt(internalOrderIdRaw, 10);
  if (
    Number.isNaN(internalOrderId) ||
    !razorpay_order_id ||
    !razorpay_payment_id ||
    !razorpay_signature
  ) {
    res.status(400).json({ message: 'Missing payment verification fields' });
    return;
  }

  try {
    const order = await prisma.order.findFirst({
      where: {
        id: internalOrderId,
        customerId,
        status: 'PENDING',
        razorpayOrderId: razorpay_order_id,
      },
    });

    if (!order) {
      res.status(404).json({ message: 'Order mismatch or already paid' });
      return;
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');

    if (expected !== razorpay_signature) {
      res.status(400).json({ message: 'Invalid payment signature' });
      return;
    }

    await fulfillOrderAfterPayment(order.id, 'razorpay');

    res.status(200).json({ message: 'Payment verified. Order confirmed.' });
  } catch (err: any) {
    res.status(500).json({
      message: err?.message || 'Could not complete order after payment',
    });
  }
};
