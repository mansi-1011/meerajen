// Shop routes
import { Router } from 'express';
import { createShop } from '../controllers/shop.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

// Only logged in users with the 'SELLER' role can access this endpoint
router.post('/', authenticateToken, authorizeRole(['SELLER']), createShop);

export default router;