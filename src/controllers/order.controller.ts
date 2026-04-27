// Order controller
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth.middleware';

const prisma = new PrismaClient();

interface CartItem {
  productId: number;
  quantity: number;
}

export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  const { items }: { items: CartItem[] } = req.body;
  const customerId = req.user?.userId;

  if (!customerId) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  if (!items || items.length === 0) {
    res.status(400).json({ message: 'Cart cannot be empty.' });
    return;
  }

  try {
    // 1. Fetch all products from the cart to get their current price and stock
    const productIds = items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    let totalAmount = 0;
    const orderItemsData = [];

    // 2. Validate stock and calculate total amount
    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);

      if (!product) {
        throw new Error(`Product with ID ${item.productId} not found.`);
      }

      if (product.stockCount < item.quantity) {
        throw new Error(`Not enough stock for product: ${product.title}. Available: ${product.stockCount}, Requested: ${item.quantity}`);
      }

      totalAmount += product.price * item.quantity;
      orderItemsData.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price, // Lock the price at the time of order creation
      });
    }

    // 3. Use a transaction to create the Order and its OrderItems atomically
    const newOrder = await prisma.order.create({
      data: {
        customerId,
        totalAmount,
        status: 'PENDING',
        items: { create: orderItemsData },
      },
      include: { items: true },
    });

    res.status(201).json({ message: 'Order created successfully. Please proceed to payment.', order: newOrder });
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Error creating order' });
  }
};

export const confirmOrderPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  const orderId = parseInt(req.params.id, 10);
  const customerId = req.user?.userId;

  if (isNaN(orderId)) {
    res.status(400).json({ message: 'Invalid Order ID' });
    return;
  }

  try {
    // Find the order to ensure it belongs to the user and is pending
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        customerId: customerId, // Security: Make sure user owns the order
      },
      include: {
        items: true, // Include the items to know what stock to deduct
      },
    });

    if (!order) {
      res.status(404).json({ message: 'Order not found or does not belong to user.' });
      return;
    }

    if (order.status !== 'PENDING') {
      res.status(400).json({ message: `Order is already ${order.status}.` });
      return;
    }

    // Use a transaction to ensure atomicity. All operations succeed or none do.
    const transactionOperations = order.items.map(item =>
      prisma.product.update({
        where: { id: item.productId },
        data: { stockCount: { decrement: item.quantity } },
      })
    );

    transactionOperations.push(prisma.order.update({ where: { id: orderId }, data: { status: 'PAID' } }));

    await prisma.$transaction(transactionOperations);

    res.status(200).json({ message: 'Payment confirmed. Order status updated to PAID and stock deducted.' });
  } catch (error) {
    res.status(500).json({ message: 'Transaction failed. Order and stock levels are unchanged.', error });
  }
};

export const getCustomerOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  const customerId = req.user?.userId;

  if (!customerId) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  try {
    const orders = await prisma.order.findMany({
      where: { customerId },
      include: {
        items: {
          include: {
            product: {
              select: { title: true, description: true } // Provide product details in the history
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' } // Show newest orders first
    });

    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching order history', error });
  }
};

export const getSellerOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  const sellerId = req.user?.userId;

  if (!sellerId) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  try {
    const shop = await prisma.shop.findUnique({ where: { sellerId } });
    if (!shop) {
      res.status(404).json({ message: 'Shop not found' });
      return;
    }

    const orders = await prisma.order.findMany({
      where: {
        items: {
          some: {
            product: { shopId: shop.id },
          },
        },
      },
      include: {
        items: {
          where: {
            product: { shopId: shop.id }, // Only include items belonging to this seller
          },
          include: {
            product: { select: { title: true, price: true } },
          },
        },
        customer: {
          select: { email: true }, // Provide customer email so the seller knows who to contact/ship to
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching seller orders', error });
  }
};