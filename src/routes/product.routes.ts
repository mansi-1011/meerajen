// Product routes
import { Router } from 'express';
import { createProduct, getSellerProducts, getAllProducts } from '../controllers/product.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

// Public route: Anyone can browse products
router.get('/', getAllProducts);

// Only logged-in users with the 'SELLER' role can access these endpoints
router.post('/', authenticateToken, authorizeRole(['SELLER']), createProduct);
router.get('/my-products', authenticateToken, authorizeRole(['SELLER']), getSellerProducts);

export default router;