import { prisma } from '../prisma/client';
import { Prisma } from '@prisma/client';

interface PaginationResult<T> {
  tickets: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

interface TicketValidation {
  isValid: boolean;
  ticket?: any;
  message: string;
}

class TicketRepository {
  static async findByCode(code: string) {
    return await prisma.ticket.findUnique({
      where: { ticket_code: code },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            start_at: true,
            end_at: true,
            venue: true,
            cover_image: true
          }
        }
      }
    });
  }

  static async findById(id: number) {
    return await prisma.ticket.findUnique({
      where: { id: BigInt(id) },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            start_at: true,
            venue: true,
            end_at: true,
            cover_image: true
          }
        },
        order: {
          select: {
            id: true,
            order_number: true,
            user_name: true,
            user_email: true,
            event: {
              select: {
                id: true,
                title: true,
                start_at: true,
                venue: true,
                address: true
              }
            }
          }
        }
      }
    });
  }

  static async findByEmail(email: string, page: number = 1, limit: number = 20): Promise<PaginationResult<any>> {
    const skip = (page - 1) * limit;
    const [tickets, total] = await Promise.all([
      prisma.ticket.findMany({
        where: { buyer_email: email },
        include: {
          event: {
            select: {
              id: true,
              title: true,
              start_at: true,
              end_at: true,
              venue: true,
              cover_image: true
            }
          }
        },
        skip,
        take: limit,
        orderBy: { created_at: 'desc' }
      }),
      prisma.ticket.count({ where: { buyer_email: email } })
    ]);
    return {
      tickets,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  static async validate(code: string): Promise<TicketValidation> {
    const ticket = await prisma.ticket.findUnique({
      where: { ticket_code: code },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            start_at: true,
            end_at: true,
            venue: true,
            cover_image: true
          }
        }
      }
    });

    if (!ticket) {
      return { isValid: false, message: 'Ticket not found' };
    }

    if (ticket.status === 'cancelled') {
      return { isValid: false, message: 'Ticket has been cancelled' };
    }

    if (ticket.status === 'used') {
      return {
        isValid: false,
        ticket,
        message: `Ticket already used on ${ticket.used_at?.toLocaleString()}`
      };
    }

    return {
      isValid: true,
      ticket,
      message: 'Ticket is valid'
    };
  }

  static async markAsUsed(code: string) {
    return await prisma.ticket.update({
      where: { ticket_code: code },
      data: {
        status: 'used',
        used_at: new Date()
      },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            start_at: true,
            end_at: true,
            venue: true,
            cover_image: true
          }
        }
      }
    });
  }

  static async cancel(id: number) {
    return await prisma.ticket.update({
      where: { id: BigInt(id) },
      data: { status: 'cancelled' }
    });
  }

  static async countByEvent(eventId: number): Promise<{ total: number; active: number; used: number; cancelled: number }> {
    const [total, active, used, cancelled] = await Promise.all([
      prisma.ticket.count({ where: { event_id: BigInt(eventId) } }),
      prisma.ticket.count({ where: { event_id: BigInt(eventId), status: 'valid' } }),
      prisma.ticket.count({ where: { event_id: BigInt(eventId), status: 'used' } }),
      prisma.ticket.count({ where: { event_id: BigInt(eventId), status: 'cancelled' } })
    ]);
    return { total, active, used, cancelled };
  }

  static async findByOrder(orderId: number) {
    return await prisma.ticket.findMany({
      where: { order_id: BigInt(orderId) },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            start_at: true,
            end_at: true,
            venue: true,
            cover_image: true
          }
        }
      }
    });
  }

  static async createBulk(tickets: Prisma.TicketCreateManyInput[]): Promise<number> {
    const result = await prisma.ticket.createMany({
      data: tickets
    });
    return result.count;
  }

  static async getStats(eventId?: number): Promise<{ totalTickets: number; soldTickets: number; usedTickets: number; revenue: number }> {
    const where: Prisma.TicketWhereInput = eventId ? { event_id: BigInt(eventId) } : {};
    
    const [totalTickets, soldTickets, usedTickets] = await Promise.all([
      prisma.ticket.count({ where }),
      prisma.ticket.count({ where: { ...where, status: { in: ['valid', 'used'] } } }),
      prisma.ticket.count({ where: { ...where, status: 'used' } })
    ]);

    // Calculate revenue from orders related to these tickets
    const orders = await prisma.order.findMany({
      where: {
        payment_status: 'completed',
        ...(eventId ? { event_id: BigInt(eventId) } : {})
      },
      select: {
        total_amount: true
      }
    });

    const revenue = orders.reduce((sum: number, order: any) => sum + Number(order.total_amount), 0);

    return {
      totalTickets,
      soldTickets,
      usedTickets,
      revenue
    };
  }
}

export default TicketRepository;
