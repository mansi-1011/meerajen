import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createError } from '../middlewares/error.middleware';

const prisma = new PrismaClient();

export const createReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { productId, rating, title, content, images } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      throw createError('Unauthorized', 401);
    }

    if (!productId || !rating) {
      throw createError('Product ID and rating are required', 400);
    }

    if (rating < 1 || rating > 5) {
      throw createError('Rating must be between 1 and 5', 400);
    }

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { shop: true }
    });

    if (!product) {
      throw createError('Product not found', 404);
    }

    // Check if user has purchased the product
    const hasPurchased = await prisma.order.findFirst({
      where: {
        customerId: userId,
        items: {
          some: { productId }
        },
        status: 'DELIVERED'
      }
    });

    if (!hasPurchased) {
      throw createError('You can only review products you have purchased', 403);
    }

    // Check if user already reviewed this product
    const existingReview = await prisma.review.findFirst({
      where: {
        userId,
        productId
      }
    });

    if (existingReview) {
      throw createError('You have already reviewed this product', 400);
    }

    const review = await prisma.review.create({
      data: {
        rating,
        title,
        content,
        images: images || [],
        userId,
        productId,
        shopId: product.shopId,
        isVerified: true
      },
      include: {
        user: {
          select: { firstName: true, lastName: true, email: true }
        },
        product: {
          select: { title: true }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      review,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: { message: error.message || 'Error creating review' }
    });
  }
};

export const getProductReviews = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { productId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const reviews = await prisma.review.findMany({
      where: { productId: parseInt(productId) },
      include: {
        user: {
          select: { firstName: true, lastName: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    });

    const total = await prisma.review.count({
      where: { productId: parseInt(productId) }
    });

    const averageRating = await prisma.review.aggregate({
      where: { productId: parseInt(productId) },
      _avg: { rating: true }
    });

    res.status(200).json({
      success: true,
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      averageRating: averageRating._avg.rating || 0,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { message: 'Error fetching product reviews' }
    });
  }
};

export const getUserReviews = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    if (!userId) {
      throw createError('Unauthorized', 401);
    }

    const reviews = await prisma.review.findMany({
      where: { userId },
      include: {
        product: {
          select: { title: true, images: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    });

    const total = await prisma.review.count({
      where: { userId }
    });

    res.status(200).json({
      success: true,
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: { message: error.message || 'Error fetching user reviews' }
    });
  }
};
