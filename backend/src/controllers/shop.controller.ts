// Shop controller
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth.middleware';

const prisma = new PrismaClient();

export const createShop = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description } = req.body;
    const sellerId = req.user?.userId;

    if (!sellerId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    // 1. Check if the seller already has a shop (1:1 relation)
    const existingShop = await prisma.shop.findUnique({ where: { sellerId } });
    if (existingShop) {
      res.status(400).json({ message: 'You already have a registered shop.' });
      return;
    }

    // 2. Create the shop (isApproved defaults to false in the schema)
    const newShop = await prisma.shop.create({
      data: {
        name,
        description,
        sellerId,
      },
    });

    res.status(201).json({ message: 'Shop created successfully. Pending admin approval.', shop: newShop });
  } catch (error) {
    res.status(500).json({ message: 'Error creating shop', error });
  }
};

export const getMyShop = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const sellerId = req.user?.userId;
    if (!sellerId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const shop = await prisma.shop.findUnique({
      where: { sellerId },
      include: {
        _count: { select: { products: true } },
      },
    });

    if (!shop) {
      res.status(404).json({ message: 'No shop registered yet' });
      return;
    }

    res.status(200).json({ shop });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching shop', error });
  }
};