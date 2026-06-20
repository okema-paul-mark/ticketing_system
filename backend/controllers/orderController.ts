import { Request, Response } from 'express';
import OrderRepository from '../repositories/OrderRepository';
import OrderService from '../services/OrderService';
import { CreateOrderDTO } from '../types/index';

class OrderController {
  async createOrder(req: Request, res: Response): Promise<void> {
    try {
      const data = req.body as CreateOrderDTO;

      // Validate input
      if (!data.event_id || !data.buyer_name || !data.buyer_email || !data.tickets || data.tickets.length === 0) {
        res.status(400).json({
          status: 'error',
          message: 'Event ID, buyer name, email, and tickets are required',
        });
        return;
      }

      const order = await OrderService.createOrder(data);

      res.status(201).json({
        status: 'success',
        message: 'Order created successfully',
        order,
      });
    } catch (error: any) {
      res.status(400).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getAllOrders(req: Request, res: Response): Promise<void> {
    try {
      const { status, buyer_email, organizer_id, page = '1', limit = '20' } = req.query;

      const filters: any = {};
      if (status) filters.status = status as string;
      if (buyer_email) filters.user_email = buyer_email as string;
      if (organizer_id) filters.organizer_id = parseInt(organizer_id as string);

      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      const orders = await OrderRepository.findMany(filters, skip, limitNum);

      res.json({
        status: 'success',
        orders,
        pagination: {
          page: pageNum,
          limit: limitNum,
        },
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getOrder(req: Request, res: Response): Promise<void> {
    try {
      const { orderId } = req.params;

      const order = await OrderRepository.findById(parseInt(orderId));

      if (!order) {
        res.status(404).json({
          status: 'error',
          message: 'Order not found',
        });
        return;
      }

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

  async getCustomerOrders(req: Request, res: Response): Promise<void> {
    try {
      const { customerEmail } = req.params;

      const orders = await OrderService.getOrders(customerEmail);

      res.json({
        status: 'success',
        orders,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getOrderStats(req: Request, res: Response): Promise<void> {
    try {
      const { organizer_id } = req.query;

      const filters: any = {};
      if (organizer_id) filters.organizer_id = parseInt(organizer_id as string);

      const stats = await OrderRepository.getStats(filters);

      res.json({
        status: 'success',
        stats,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async updateOrderStatus(req: Request, res: Response): Promise<void> {
    try {
      const { orderId } = req.params;
      const { status } = req.body as { status: string };

      if (!status) {
        res.status(400).json({
          status: 'error',
          message: 'Status is required',
        });
        return;
      }

      const order = await OrderRepository.updateStatus(parseInt(orderId), status);

      res.json({
        status: 'success',
        message: 'Order status updated',
        order,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async deleteOrder(req: Request, res: Response): Promise<void> {
    try {
      const { orderId } = req.params;

      const order = await OrderRepository.findById(parseInt(orderId));
      if (!order) {
        res.status(404).json({
          status: 'error',
          message: 'Order not found',
        });
        return;
      }

      // For now, we'll just update status to cancelled instead of deleting
      await OrderRepository.updateStatus(parseInt(orderId), 'cancelled');

      res.json({
        status: 'success',
        message: 'Order deleted successfully',
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }
}

export default new OrderController();
