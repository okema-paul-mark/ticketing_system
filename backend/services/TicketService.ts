import TicketRepository from '../repositories/TicketRepository';
import { PrismaClient, TicketStatus } from '@prisma/client';

const prisma = new PrismaClient();

class TicketService {
  async getTicketById(ticketId: number) {
    return TicketRepository.findById(ticketId);
  }

  async getTicketsByOrder(orderId: number) {
    return TicketRepository.findByOrder(orderId);
  }

  async validateTicket(ticketCode: string) {
    const ticket = await TicketRepository.findByCode(ticketCode);

    if (!ticket) {
      throw new Error('Ticket not found');
    }

    if (ticket.status !== TicketStatus.valid) {
      throw new Error(`Ticket is ${ticket.status}`);
    }

    return ticket;
  }

  async useTicket(ticketCode: string) {
    const ticket = await TicketRepository.findByCode(ticketCode);

    if (!ticket) {
      throw new Error('Ticket not found');
    }

    if (ticket.status !== TicketStatus.valid) {
      throw new Error(`Ticket is already ${ticket.status}`);
    }

    return await TicketRepository.markAsUsed(ticketCode);
  }

  async cancelTicket(ticketCode: string, _reason: string) {
    const ticket = await TicketRepository.findByCode(ticketCode);

    if (!ticket) {
      throw new Error('Ticket not found');
    }

    return await TicketRepository.cancel(Number(ticket.id));
  }

  async getTicketStats(eventId: number) {
    const stats = await TicketRepository.getStats(eventId);
    return {
      totalIssued: stats.totalTickets,
      used: stats.usedTickets,
      valid: stats.soldTickets,
      cancelled: stats.totalTickets - stats.soldTickets,
    };
  }

  async refundTicket(ticketCode: string, _reason: string) {
    const ticket = await TicketRepository.findByCode(ticketCode);

    if (!ticket) {
      throw new Error('Ticket not found');
    }

    await prisma.ticket.update({
      where: { id: BigInt(ticket.id) },
      data: {
        status: TicketStatus.refunded,
      },
    });

    return TicketRepository.findByCode(ticketCode);
  }

  async bulkRefundTickets(orderId: number, _reason: string) {
    const tickets = await TicketRepository.findByOrder(orderId);

    await Promise.all(
      tickets.map((ticket) =>
        prisma.ticket.update({
          where: { id: BigInt(ticket.id) },
          data: {
            status: TicketStatus.refunded,
          },
        })
      )
    );

    return TicketRepository.findByOrder(orderId);
  }
}

export default new TicketService();
