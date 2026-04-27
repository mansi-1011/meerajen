import { Router } from 'express';
import { createCategory, getCategories, getCategory } from '../controllers/category.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

// Public routes
router.get('/', getCategories);
router.get('/:slug', getCategory);

// Admin only routes
router.post('/', authenticateToken, authorizeRole(['SUPER_ADMIN']), createCategory);

export default router;
