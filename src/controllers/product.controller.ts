// Product controller
import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth.middleware';

const prisma = new PrismaClient();

export const createProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, price, stockCount } = req.body;
    const sellerId = req.user?.userId;

    if (!sellerId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    // Find the seller's shop to get the shopId
    const shop = await prisma.shop.findUnique({ where: { sellerId } });
    if (!shop) {
      res.status(404).json({ message: 'Shop not found. Please create a shop first.' });
      return;
    }

    // Ensure the shop has been approved by a Super Admin
    if (!shop.isApproved) {
      res.status(403).json({ message: 'Your shop must be approved by an admin before you can add products.' });
      return;
    }

    const newProduct = await prisma.product.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        stockCount: parseInt(stockCount, 10),
        shopId: shop.id, // Automatically link the product to the seller's shop
      },
    });

    res.status(201).json({ message: 'Product added successfully', product: newProduct });
  } catch (error) {
    res.status(500).json({ message: 'Error adding product', error });
  }
};

export const getSellerProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const sellerId = req.user?.userId;
    const shop = await prisma.shop.findUnique({ where: { sellerId: sellerId } });
    
    const products = shop ? await prisma.product.findMany({ where: { shopId: shop.id } }) : [];
    res.status(200).json({ products });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching products', error });
  }
};

export const getAllProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    // Fetch all products and include the shop's name so customers know who they are buying from
    const products = await prisma.product.findMany({
      include: {
        shop: {
          select: { name: true },
        },
      },
    });
    
    res.status(200).json({ products });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching products', error });
  }
};