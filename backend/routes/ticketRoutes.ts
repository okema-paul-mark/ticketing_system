import { Router } from 'express';
import ticketController from '../controllers/ticketController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/order/:orderId', ticketController.getTicketsByOrder);
router.get('/:ticketId/download', ticketController.downloadTicket);
router.get('/:ticketCode', ticketController.validateTicket);
router.post('/:ticketCode/use', ticketController.useTicket);
router.patch('/:ticketCode/cancel', ticketController.cancelTicket);
router.patch('/:ticketCode/refund', authenticate, ticketController.refundTicket);
router.get('/stats/:eventId', ticketController.getTicketStats);
router.patch('/order/:orderId/bulk-refund', authenticate, ticketController.bulkRefundTickets);

export default router;
