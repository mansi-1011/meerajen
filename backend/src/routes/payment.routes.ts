import { Router } from 'express';
import {
  getPaymentConfig,
  createRazorpayOrder,
  verifyRazorpayPayment,
} from '../controllers/payment.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

router.get('/config', getPaymentConfig);
router.post(
  '/razorpay/order',
  authenticateToken,
  authorizeRole(['CUSTOMER']),
  createRazorpayOrder
);
router.post(
  '/razorpay/verify',
  authenticateToken,
  authorizeRole(['CUSTOMER']),
  verifyRazorpayPayment
);

export default router;
