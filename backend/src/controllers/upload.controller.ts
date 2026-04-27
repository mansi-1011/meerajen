import { Response } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { AuthRequest } from '../middlewares/auth.middleware';
import { createError } from '../middlewares/error.middleware';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadImages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      throw createError('Unauthorized', 401);
    }

    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      throw createError('No images provided', 400);
    }

    const uploadPromises = (req.files as Express.Multer.File[]).map(async (file) => {
      try {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: 'meera-jen-jewels',
          resource_type: 'image',
          quality: 'auto',
          fetch_format: 'auto',
        });

        return {
          url: result.secure_url,
          publicId: result.public_id,
        };
      } catch (error) {
        console.error('Error uploading to Cloudinary:', error);
        throw createError('Failed to upload image', 500);
      }
    });

    const uploadedImages = await Promise.all(uploadPromises);

    res.status(200).json({
      success: true,
      message: 'Images uploaded successfully',
      images: uploadedImages,
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      error: { message: error.message || 'Error uploading images' }
    });
  }
};
