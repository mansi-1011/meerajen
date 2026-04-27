// Product routes
import { Router } from 'express';
import { 
  createProduct, 
  getSellerProducts, 
  getAllProducts, 
  getProductById,
  updateProduct,
  deleteProduct 
} from '../controllers/product.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

// Public routes
router.get('/', getAllProducts);

// Seller routes must be registered before `/:id` so `my-products` is not captured as an id
router.post('/', authenticateToken, authorizeRole(['SELLER']), createProduct);
router.get('/my-products', authenticateToken, authorizeRole(['SELLER']), getSellerProducts);
router.get('/:id', getProductById);
router.put('/:id', authenticateToken, authorizeRole(['SELLER']), updateProduct);
router.delete('/:id', authenticateToken, authorizeRole(['SELLER']), deleteProduct);

export default router;