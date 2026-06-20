import { Router } from 'express';
import orderController from '../controllers/orderController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Stats route - must come before dynamic routes
router.get('/stats/summary', orderController.getOrderStats);

// Order routes
router.get('/', orderController.getAllOrders);
router.post('/', orderController.createOrder);
router.get('/:orderId', orderController.getOrder);
router.get('/customer/:customerEmail', orderController.getCustomerOrders);
router.patch('/:orderId/status', orderController.updateOrderStatus);
router.delete('/:orderId', authenticate, orderController.deleteOrder);

export default router;
