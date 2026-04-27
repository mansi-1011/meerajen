import { Router } from 'express';
import { createReview, getProductReviews, getUserReviews } from '../controllers/review.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// Public routes
router.get('/product/:productId', getProductReviews);

// Protected routes
router.post('/', authenticateToken, createReview);
router.get('/my-reviews', authenticateToken, getUserReviews);

export default router;
