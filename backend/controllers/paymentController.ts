import { Request, Response } from 'express';
import PaymentService from '../services/PaymentService';
import { InitializePaymentDTO, PesapalWebhookPayload } from '../types/index';

class PaymentController {
  async initializePayment(req: Request, res: Response): Promise<void> {
    try {
      const data = req.body as InitializePaymentDTO;

      // Validate required fields
      if (!data.orderId || !data.amount || !data.currency || !data.customerEmail) {
        res.status(400).json({
          status: 'error',
          message: 'Order ID, amount, currency, and customer email are required',
        });
        return;
      }

      const payment = await PaymentService.initializePayment(data);

      res.status(201).json({
        status: 'success',
        message: 'Payment initialized successfully',
        payment,
      });
    } catch (error: any) {
      res.status(400).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async handleWebhook(req: Request, res: Response): Promise<void> {
    try {
      const payload = req.body as PesapalWebhookPayload;

      // Validate webhook payload
      if (!payload.OrderTrackingId || !payload.OrderMerchantReference) {
        res.status(400).json({
          status: 'error',
          message: 'Invalid webhook payload',
        });
        return;
      }

      const order = await PaymentService.handleWebhookPayment(payload);

      res.json({
        status: 'success',
        message: 'Webhook processed successfully',
        order,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getPaymentStatus(req: Request, res: Response): Promise<void> {
    try {
      const { orderId } = req.params;

      const order = await PaymentService.handleWebhookPayment({
        OrderTrackingId: orderId,
        OrderMerchantReference: '',
        OrderNotificationType: '',
      });

      res.json({
        status: 'success',
        order,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async refundPayment(req: Request, res: Response): Promise<void> {
    try {
      const { orderId } = req.params;
      const { reason } = req.body as { reason: string };

      if (!reason) {
        res.status(400).json({
          status: 'error',
          message: 'Refund reason is required',
        });
        return;
      }

      const order = await PaymentService.refundPayment(parseInt(orderId), reason);

      res.json({
        status: 'success',
        message: 'Refund initiated successfully',
        order,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }
}

export default new PaymentController();
