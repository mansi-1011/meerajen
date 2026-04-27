// Order routes
import { Router } from 'express';
import { createOrder, confirmOrderPayment, getCustomerOrders, getSellerOrders } from '../controllers/order.controller';
import { authenticateToken, authorizeRole } from '../middlewares/auth.middleware';

const router = Router();

// Only logged-in CUSTOMERS can create an order
router.post('/', authenticateToken, authorizeRole(['CUSTOMER']), createOrder);

// Simulates a payment webhook or confirmation step
router.post('/:id/confirm-payment', authenticateToken, authorizeRole(['CUSTOMER']), confirmOrderPayment);

// View order history for the logged-in customer
router.get('/my-orders', authenticateToken, authorizeRole(['CUSTOMER']), getCustomerOrders);

// View orders that a seller needs to fulfill
router.get('/seller-orders', authenticateToken, authorizeRole(['SELLER']), getSellerOrders);

export default router;