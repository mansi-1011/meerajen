// Admin controller
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth.middleware';

const prisma = new PrismaClient();

export const approveShop = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const shopId = parseInt(req.params.id, 10);

    if (isNaN(shopId)) {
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