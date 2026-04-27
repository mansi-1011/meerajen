import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createError } from '../middlewares/error.middleware';

const prisma = new PrismaClient();

export const createCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description, image } = req.body;

    if (!name) {
      throw createError('Category name is required', 400);
    }

    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const existingCategory = await prisma.category.findUnique({ where: { slug } });
    if (existingCategory) {
      throw createError('Category with this name already exists', 400);
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description,
        image,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: { message: error.message || 'Error creating category' }
    });
  }
};

export const getCategories = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true }
        }
      },
      orderBy: { name: 'asc' }
    });

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { message: 'Error fetching categories' }
    });
  }
};

export const getCategory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;

    const category = await prisma.category.findUnique({
      where: { slug },
      include: {
        products: {
          where: { status: 'ACTIVE' },
          include: {
            shop: {
              select: { name: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 20
        },
        _count: {
          select: { products: true }
        }
      }
    });

    if (!category) {
      throw createError('Category not found', 404);
    }

    res.status(200).json({
      success: true,
      category,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: { message: error.message || 'Error fetching category' }
    });
  }
};
