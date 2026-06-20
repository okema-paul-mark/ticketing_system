import { prisma } from '../prisma/client';
import { Prisma } from '@prisma/client';

interface PaginationResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

class OrderRepository {
  static async create(data: Prisma.OrderCreateInput) {
    return await prisma.order.create({
      data,
      include: {
        orderItems: true,
        tickets: true,
        event: {
          select: {
            id: true,
            title: true,
            start_at: true,
            venue: true,
            description: true,
            end_at: true,
            address: true,
            city: true,
            country: true,
            cover_image: true
          }
        }
      }
    });
  }

  static async findById(id: number) {
    return await prisma.order.findUnique({
      where: { id: BigInt(id) },
      include: {
        orderItems: true,
        tickets: true,
        event: {
          select: {
            id: true,
            title: true,
            description: true,
            start_at: true,
            end_at: true,
            venue: true,
            address: true,
            city: true,
            country: true,
            cover_image: true
          }
        }
      }
    });
  }

  static async findByEmail(email: string, page: number = 1, limit: number = 20): Promise<PaginationResult<any>> {
    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { user_email: email },
        include: {
          orderItems: true,
          tickets: true,
          event: {
            select: {
              id: true,
              title: true,
              start_at: true,
              venue: true,
              description: true,
              end_at: true,
              address: true,
              city: true,
              country: true,
              cover_image: true
            }
          }
        },
        skip,
        take: limit,
        orderBy: { created_at: 'desc' }
      }),
      prisma.order.count({ where: { user_email: email } })
    ]);
    return {
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  static async findByOrderNumber(orderNumber: string) {
    return await prisma.order.findUnique({
      where: { order_number: orderNumber },
      include: {
        orderItems: true,
        tickets: true,
        event: {
          select: {
            id: true,
            title: true,
            description: true,
            start_at: true,
            end_at: true,
            venue: true,
            address: true,
            city: true,
            country: true,
            cover_image: true
          }
        }
      }
    });
  }

  static async updateStatus(id: number, status: string) {
    return await prisma.order.update({
      where: { id: BigInt(id) },
      data: { status: status as any },
      include: {
        orderItems: true,
        tickets: true,
        event: {
          select: {
            id: true,
            title: true,
            start_at: true,
            venue: true,
            description: true,
            end_at: true,
            address: true,
            city: true,
            country: true,
            cover_image: true
          }
        }
      }
    });
  }

  static async updatePaymentStatus(id: number, paymentStatus: string, paymentReference?: string) {
    return await prisma.order.update({
      where: { id: BigInt(id) },
      data: {
        payment_status: paymentStatus,
        ...(paymentReference ? { payment_reference: paymentReference } : {})
      }
    });
  }

  static async getTotalRevenue(eventId?: number): Promise<number> {
    const result = await prisma.order.aggregate({
      where: {
        payment_status: 'completed',
        ...(eventId ? { event_id: BigInt(eventId) } : {})
      },
      _sum: {
        total_amount: true
      }
    });
    return Number(result._sum.total_amount || 0);
  }

  static async getOrderStats(eventId?: number): Promise<{ totalOrders: number; completedOrders: number; pendingOrders: number; totalRevenue: number }> {
    const where: Prisma.OrderWhereInput = eventId ? { event_id: BigInt(eventId) } : {};
    
    const [totalOrders, completedOrders, pendingOrders, revenue] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.count({ where: { ...where, payment_status: 'completed' } }),
      prisma.order.count({ where: { ...where, payment_status: 'pending' } }),
      this.getTotalRevenue(eventId)
    ]);

    return {
      totalOrders,
      completedOrders,
      pendingOrders,
      totalRevenue: revenue
    };
  }

  static async findAll(page: number = 1, limit: number = 20, filters: { status?: string; eventId?: number } = {}): Promise<PaginationResult<any>> {
    const skip = (page - 1) * limit;
    const where: Prisma.OrderWhereInput = {
      ...(filters.status ? { status: filters.status as any } : {}),
      ...(filters.eventId ? { event_id: BigInt(filters.eventId) } : {})
    };

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          orderItems: true,
          tickets: true,
          event: {
            select: {
              id: true,
              title: true,
              start_at: true,
              venue: true,
              description: true,
              end_at: true,
              address: true,
              city: true,
              country: true,
              cover_image: true
            }
          }
        },
        skip,
        take: limit,
        orderBy: { created_at: 'desc' }
      }),
      prisma.order.count({ where })
    ]);

    return {
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  static async findMany(filters: any = {}, skip: number = 0, take: number = 20) {
    const where: Prisma.OrderWhereInput = {};
    
    if (filters.status) where.status = filters.status;
    if (filters.user_email) where.user_email = filters.user_email;
    if (filters.organizer_id) {
      where.event = {
        organizer_id: BigInt(filters.organizer_id)
      };
    }

    return await prisma.order.findMany({
      where,
      include: {
        orderItems: true,
        tickets: true,
        event: {
          select: {
            id: true,
            title: true,
            start_at: true,
            venue: true,
            description: true,
            end_at: true,
            address: true,
            city: true,
            country: true,
            cover_image: true,
            organizer_id: true
          }
        }
      },
      skip,
      take,
      orderBy: { created_at: 'desc' }
    });
  }

  static async getStats(filters: any = {}) {
    const where: Prisma.OrderWhereInput = {};
    
    if (filters.organizer_id) {
      where.event = {
        organizer_id: BigInt(filters.organizer_id)
      };
    }

    const [totalOrders, pendingOrders, confirmedOrders, completedOrders, revenue] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.count({ where: { ...where, status: 'pending' } }),
      prisma.order.count({ where: { ...where, status: 'confirmed' } }),
      prisma.order.count({ where: { ...where, status: 'completed' } }),
      prisma.order.aggregate({
        where: { ...where, payment_status: 'completed' },
        _sum: { total_amount: true }
      })
    ]);

    return {
      totalOrders,
      pendingOrders,
      confirmedOrders,
      completedOrders,
      totalRevenue: Number(revenue._sum.total_amount || 0)
    };
  }
}

export default OrderRepository;
