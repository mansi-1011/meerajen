// Product controller
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createError } from '../middlewares/error.middleware';

const prisma = new PrismaClient();

export const createProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { 
      title, 
      description, 
      price, 
      comparePrice,
      costPerItem,
      weight,
      sku,
      trackQuantity = true,
      stockCount = 0,
      images = [],
      tags = [],
      categoryId 
    } = req.body;
    
    const sellerId = req.user?.userId;

    if (!sellerId) {
      throw createError('Unauthorized', 401);
    }

    if (!title || !description || !price || !categoryId) {
      throw createError('Title, description, price, and category are required', 400);
    }

    // Find the seller's shop
    const shop = await prisma.shop.findUnique({ where: { sellerId } });
    if (!shop) {
      throw createError('Shop not found. Please create a shop first.', 404);
    }

    if (!shop.isApproved) {
      throw createError('Your shop must be approved by an admin before you can add products.', 403);
    }

    // Generate slug from title
    const slug = title.toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      + '-' + Date.now();

    const newProduct = await prisma.product.create({
      data: {
        title,
        slug,
        description,
        price: parseFloat(price),
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        costPerItem: costPerItem ? parseFloat(costPerItem) : null,
        weight: weight ? parseFloat(weight) : null,
        sku,
        trackQuantity,
        stockCount: parseInt(stockCount.toString(), 10),
        images,
        tags,
        shopId: shop.id,
        categoryId: parseInt(categoryId, 10),
        status: 'ACTIVE'
      },
      include: {
        shop: {
          select: { name: true }
        },
        category: {
          select: { name: true }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: newProduct,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: { message: error.message || 'Error creating product' }
    });
  }
};

export const getSellerProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const sellerId = req.user?.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    if (!sellerId) {
      throw createError('Unauthorized', 401);
    }

    const shop = await prisma.shop.findUnique({ where: { sellerId } });
    if (!shop) {
      throw createError('Shop not found', 404);
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where: { shopId: shop.id },
        include: {
          category: {
            select: { name: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.product.count({
        where: { shopId: shop.id }
      })
    ]);

    res.status(200).json({
      success: true,
      products,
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
      error: { message: error.message || 'Error fetching products' }
    });
  }
};

export const getAllProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const category = req.query.category as string;
    const search = req.query.search as string;
    const sortBy = req.query.sortBy as string || 'createdAt';
    const sortOrder = req.query.sortOrder as string || 'desc';
    const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined;
    const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined;

    const where: any = {
      status: 'ACTIVE',
      shop: {
        isApproved: true
      }
    };

    if (category) {
      where.category = {
        slug: category
      };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { hasSome: [search] } }
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          shop: {
            select: { name: true, logo: true }
          },
          category: {
            select: { name: true, slug: true }
          }
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit
      }),
      prisma.product.count({ where })
    ]);

    res.status(200).json({
      success: true,
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { message: 'Error fetching products' }
    });
  }
};

export const getProductById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id: param } = req.params;
    const numericId = parseInt(param, 10);
    const isNumericId = !Number.isNaN(numericId) && String(numericId) === param;

    const product = await prisma.product.findFirst({
      where: {
        ...(isNumericId ? { id: numericId } : { slug: param }),
        status: 'ACTIVE',
        shop: {
          isApproved: true
        }
      },
      include: {
        shop: {
          select: { 
            name: true, 
            logo: true, 
            description: true 
          }
        },
        category: {
          select: { name: true, slug: true }
        },
        reviews: {
          include: {
            user: {
              select: { firstName: true, lastName: true }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!product) {
      throw createError('Product not found', 404);
    }

    // Get average rating
    const avgRating = await prisma.review.aggregate({
      where: { productId: product.id },
      _avg: { rating: true }
    });

    res.status(200).json({
      success: true,
      product: {
        ...product,
        averageRating: avgRating._avg.rating || 0,
        reviewCount: product.reviews.length
      }
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: { message: error.message || 'Error fetching product' }
    });
  }
};

export const updateProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const sellerId = req.user?.userId;

    if (!sellerId) {
      throw createError('Unauthorized', 401);
    }

    const shop = await prisma.shop.findUnique({ where: { sellerId } });
    if (!shop) {
      throw createError('Shop not found', 404);
    }

    const existingProduct = await prisma.product.findFirst({
      where: {
        id: parseInt(id, 10),
        shopId: shop.id
      }
    });

    if (!existingProduct) {
      throw createError('Product not found or you do not have permission to update it', 404);
    }

    const updateData = { ...req.body };
    if (updateData.price) {
      updateData.price = parseFloat(updateData.price);
    }
    if (updateData.stockCount) {
      updateData.stockCount = parseInt(updateData.stockCount, 10);
    }
    if (updateData.comparePrice) {
      updateData.comparePrice = parseFloat(updateData.comparePrice);
    }
    if (updateData.weight) {
      updateData.weight = parseFloat(updateData.weight);
    }

    const updatedProduct = await prisma.product.update({
      where: { id: parseInt(id, 10) },
      data: updateData,
      include: {
        shop: {
          select: { name: true }
        },
        category: {
          select: { name: true }
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: { message: error.message || 'Error updating product' }
    });
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const sellerId = req.user?.userId;

    if (!sellerId) {
      throw createError('Unauthorized', 401);
    }

    const shop = await prisma.shop.findUnique({ where: { sellerId } });
    if (!shop) {
      throw createError('Shop not found', 404);
    }

    const existingProduct = await prisma.product.findFirst({
      where: {
        id: parseInt(id, 10),
        shopId: shop.id
      }
    });

    if (!existingProduct) {
      throw createError('Product not found or you do not have permission to delete it', 404);
    }

    await prisma.product.delete({
      where: { id: parseInt(id, 10) }
    });

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: { message: error.message || 'Error deleting product' }
    });
  }
};