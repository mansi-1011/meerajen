// Admin routes
import { Router } from 'express';
import { approveShop } from '../controllers/admin.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

// Only logged-in users with the 'SUPER_ADMIN' role can access this endpoint
router.patch('/shops/:id/approve', authenticateToken, authorizeRole(['SUPER_ADMIN']), approveShop);

export default router;