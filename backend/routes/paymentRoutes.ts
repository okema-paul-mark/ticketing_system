import { Router } from 'express';
import paymentController from '../controllers/paymentController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/initialize', paymentController.initializePayment);
router.post('/webhook/pesapal', paymentController.handleWebhook);
router.get('/:orderId', paymentController.getPaymentStatus);
router.post('/:orderId/refund', authenticate, paymentController.refundPayment);

export default router;
