import { prisma } from '../prisma/client';
import { Event, Prisma } from '@prisma/client';

interface EventFilters {
  category?: string;
  city?: string;
  startDate?: Date;
  endDate?: Date;
  status?: string;
}

class EventRepository {
  static async create(data: Prisma.EventCreateInput): Promise<Event> {
    return await prisma.event.create({ data });
  }

  static async update(id: number, organizerId: number, data: Prisma.EventUpdateInput): Promise<Event> {
    return await prisma.event.update({
      where: { id: BigInt(id), organizer_id: BigInt(organizerId) },
      data,
    });
  }

  static async findPublicList(filters: EventFilters = {}): Promise<Event[]> {
    const { category, city, startDate, endDate } = filters;
    const where: Prisma.EventWhereInput = {
      ...(filters.status ? { status: filters.status as any } : {}),
      ...(category ? { category: { equals: category, mode: 'insensitive' } } : {}),
      ...(city ? { city: { contains: city, mode: 'insensitive' } } : {}),
      ...(startDate || endDate
        ? {
            start_at: {
              ...(startDate ? { gte: startDate } : {}),
              ...(endDate ? { lte: endDate } : {}),
            },
          }
        : {}),
    };

    return await prisma.event.findMany({
      where,
      orderBy: { start_at: 'asc' },
    });
  }

  static async findPublicById(id: number): Promise<Event | null> {
    return await prisma.event.findFirst({
      where: { id: BigInt(id), status: 'published' },
    });
  }

  static async findPublicWithOrganizer(id: number) {
    return await prisma.event.findFirst({
      where: { id: BigInt(id), status: 'published' },
      include: {
        organizer: {
          select: {
            id: true,
            name: true,
            business_name: true,
          },
        },
      },
    });
  }

  static async findByOrganizer(organizerId: number, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where: { organizer_id: BigInt(organizerId) },
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      prisma.event.count({ where: { organizer_id: BigInt(organizerId) } }),
    ]);
    return {
      events,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  static async findById(id: number): Promise<Event | null> {
    return await prisma.event.findUnique({
      where: { id: BigInt(id) },
    });
  }

  static async delete(id: number, organizerId: number): Promise<Event> {
    return await prisma.event.delete({
      where: { id: BigInt(id), organizer_id: BigInt(organizerId) },
    });
  }

  static async countByOrganizer(organizerId: number): Promise<number> {
    return await prisma.event.count({
      where: { organizer_id: BigInt(organizerId) },
    });
  }

  static async getUpcomingCount(organizerId: number): Promise<number> {
    return await prisma.event.count({
      where: {
        organizer_id: BigInt(organizerId),
        start_at: { gte: new Date() },
      },
    });
  }
}

export default EventRepository;
