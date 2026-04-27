// Admin routes — SUPER_ADMIN only
import { Router } from 'express';
import {
  getDashboard,
  listShops,
  approveShop,
  rejectShop,
  listOrders,
  listUsers,
  updateOrderStatus,
} from '../controllers/admin.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

const adminOnly = [authenticateToken, authorizeRole(['SUPER_ADMIN'])];

router.get('/dashboard', ...adminOnly, getDashboard);
router.get('/shops', ...adminOnly, listShops);
router.patch('/shops/:id/approve', ...adminOnly, approveShop);
router.patch('/shops/:id/reject', ...adminOnly, rejectShop);
router.get('/orders', ...adminOnly, listOrders);
router.patch('/orders/:id/status', ...adminOnly, updateOrderStatus);
router.get('/users', ...adminOnly, listUsers);

export default router;
