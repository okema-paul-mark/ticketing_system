import { Request, Response } from 'express';
import TicketService from '../services/TicketService';

class TicketController {
  async getTicketsByOrder(req: Request, res: Response): Promise<void> {
    try {
      const { orderId } = req.params;

      const tickets = await TicketService.getTicketsByOrder(parseInt(orderId));

      res.json({
        status: 'success',
        tickets,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async validateTicket(req: Request, res: Response): Promise<void> {
    try {
      const { ticketCode } = req.params;

      const ticket = await TicketService.validateTicket(ticketCode);

      res.json({
        status: 'success',
        message: 'Ticket is valid',
        ticket,
      });
    } catch (error: any) {
      res.status(400).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async useTicket(req: Request, res: Response): Promise<void> {
    try {
      const { ticketCode } = req.params;

      const ticket = await TicketService.useTicket(ticketCode);

      res.json({
        status: 'success',
        message: 'Ticket marked as used',
        ticket,
      });
    } catch (error: any) {
      res.status(400).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async cancelTicket(req: Request, res: Response): Promise<void> {
    try {
      const { ticketCode } = req.params;
      const { reason } = req.body as { reason: string };

      if (!reason) {
        res.status(400).json({
          status: 'error',
          message: 'Cancellation reason is required',
        });
        return;
      }

      const ticket = await TicketService.cancelTicket(ticketCode, reason);

      res.json({
        status: 'success',
        message: 'Ticket cancelled successfully',
        ticket,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getTicketStats(req: Request, res: Response): Promise<void> {
    try {
      const { eventId } = req.params;

      const stats = await TicketService.getTicketStats(parseInt(eventId));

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

  async refundTicket(req: Request, res: Response): Promise<void> {
    try {
      const { ticketCode } = req.params;
      const { reason } = req.body as { reason: string };

      if (!reason) {
        res.status(400).json({
          status: 'error',
          message: 'Refund reason is required',
        });
        return;
      }

      const ticket = await TicketService.refundTicket(ticketCode, reason);

      res.json({
        status: 'success',
        message: 'Ticket refunded successfully',
        ticket,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async bulkRefundTickets(req: Request, res: Response): Promise<void> {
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

      const tickets = await TicketService.bulkRefundTickets(parseInt(orderId), reason);

      res.json({
        status: 'success',
        message: 'All tickets refunded successfully',
        tickets,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async downloadTicket(req: Request, res: Response): Promise<void> {
    try {
      const { ticketId } = req.params;

      const ticket = await TicketService.getTicketById(parseInt(ticketId));

      if (!ticket) {
        res.status(404).json({
          status: 'error',
          message: 'Ticket not found',
        });
        return;
      }paulokema342

      // Generate simple ticket PDF content
      const ticketContent = `
===========================================
           EVENT TICKET
===========================================

Event: ${ticket.order.event.title}
Venue: ${ticket.order.event.venue}
Date: ${new Date(ticket.order.event.start_at).toLocaleString()}

Ticket Code: ${ticket.ticket_code}
Ticket Type: ${ticket.ticket_type}
Holder: ${ticket.order.user_name}
Email: ${ticket.order.user_email}

Order #: ${ticket.order.order_number}
Status: ${ticket.status}

===========================================
Please present this ticket at the entrance
===========================================
      `;

      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', `attachment; filename="ticket-${ticket.ticket_code}.txt"`);
      res.send(ticketContent);
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }
}

export default new TicketController();
