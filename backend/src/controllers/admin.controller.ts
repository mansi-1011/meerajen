// Admin controller — SUPER_ADMIN marketplace operations
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth.middleware';

const prisma = new PrismaClient();

export const getDashboard = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [
      totalUsers,
      totalSellers,
      totalCustomers,
      shopsPending,
      shopsApproved,
      totalOrders,
      revenueAgg,
      totalProducts,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'SELLER' } }),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.shop.count({ where: { isApproved: false } }),
      prisma.shop.count({ where: { isApproved: true } }),
      prisma.order.count(),
      prisma.order.aggregate({
        where: { status: { notIn: ['PENDING', 'CANCELLED'] } },
        _sum: { totalAmount: true },
      }),
      prisma.product.count({ where: { status: 'ACTIVE' } }),
    ]);

    const revenue = revenueAgg._sum.totalAmount ?? 0;

    const recentOrders = await prisma.order.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { email: true, firstName: true, lastName: true } },
        items: { include: { product: { select: { title: true } } } },
      },
    });

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalSellers,
        totalCustomers,
        shopsPending,
        shopsApproved,
        totalOrders,
        revenue,
        totalProducts,
      },
      recentOrders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error loading dashboard', error });
  }
};

export const listShops = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filter = req.query.filter as string | undefined;
    const where =
      filter === 'pending'
        ? { isApproved: false }
        : filter === 'approved'
          ? { isApproved: true }
          : {};

    const shops = await prisma.shop.findMany({
      where,
      include: {
        seller: { select: { id: true, email: true, firstName: true, lastName: true } },
        _count: { select: { products: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({ success: true, shops });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error listing shops', error });
  }
};

export const approveShop = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const shopId = parseInt(req.params.id, 10);

    if (Number.isNaN(shopId)) {
      res.status(400).json({ message: 'Invalid shop ID' });
      return;
    }

    const shop = await prisma.shop.findUnique({ where: { id: shopId } });
    if (!shop) {
      res.status(404).json({ message: 'Shop not found' });
      return;
    }

    const updatedShop = await prisma.shop.update({
      where: { id: shopId },
      data: { isApproved: true },
    });

    res.status(200).json({ message: 'Shop approved successfully', shop: updatedShop });
  } catch (error) {
    res.status(500).json({ message: 'Error approving shop', error });
  }
};

export const rejectShop = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const shopId = parseInt(req.params.id, 10);
    if (Number.isNaN(shopId)) {
      res.status(400).json({ message: 'Invalid shop ID' });
      return;
    }

    const shop = await prisma.shop.findUnique({ where: { id: shopId } });
    if (!shop) {
      res.status(404).json({ message: 'Shop not found' });
      return;
    }

    const updatedShop = await prisma.shop.update({
      where: { id: shopId },
      data: { isApproved: false },
    });

    res.status(200).json({ message: 'Shop approval revoked.', shop: updatedShop });
  } catch (error) {
    res.status(500).json({ message: 'Error updating shop', error });
  }
};

export const listOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status as string | undefined;

    const where = status ? { status: status as any } : {};

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { email: true, firstName: true, lastName: true } },
          items: {
            include: {
              product: { select: { title: true, images: true } },
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      orders,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error listing orders', error });
  }
};

export const listUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const role = req.query.role as string | undefined;
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = Math.min(parseInt(req.query.limit as string, 10) || 30, 100);
    const skip = (page - 1) * limit;

    const where = role ? { role: role as any } : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          createdAt: true,
          shop: { select: { id: true, name: true, isApproved: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      users,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error listing users', error });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orderId = parseInt(req.params.id, 10);
    const { status } = req.body;

    if (Number.isNaN(orderId) || !status) {
      res.status(400).json({ message: 'Invalid order or status' });
      return;
    }

    const allowed = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];
    if (!allowed.includes(status)) {
      res.status(400).json({ message: 'Invalid status value' });
      return;
    }

    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    res.status(200).json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating order', error });
  }
};
