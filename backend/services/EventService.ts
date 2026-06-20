import EventRepository from '../repositories/EventRepository';
import { Prisma, EventStatus } from '@prisma/client';

interface EventFilters {
  category?: string;
  city?: string;
  startDate?: Date;
  endDate?: Date;
  status?: string;
}

interface CreateEventDTO {
  title: string;
  description?: string;
  category?: string;
  venue?: string;
  address?: string;
  city?: string;
  country?: string;
  start_at: Date | string;
  end_at: Date | string;
  timezone?: string;
  status?: string;
  capacity?: number;
  cover_image?: string;
  ordinary_price?: number;
  vip_price?: number;
  ordinary_capacity?: number;
  vip_capacity?: number;
}

interface UpdateEventDTO {
  title?: string;
  description?: string;
  category?: string;
  venue?: string;
  address?: string;
  city?: string;
  country?: string;
  start_at?: Date | string;
  end_at?: Date | string;
  timezone?: string;
  status?: string;
  capacity?: number;
  cover_image?: string;
  ordinary_price?: number;
  vip_price?: number;
  ordinary_capacity?: number;
  vip_capacity?: number;
}

class EventService {
  async listPublicEvents(filters: EventFilters = {}): Promise<any[]> {
    return await EventRepository.findPublicList(filters);
  }

  async getPublicEvent(id: number): Promise<any> {
    return await EventRepository.findPublicWithOrganizer(id);
  }

  async listOrganizerEvents(organizerId: number, page: number = 1, limit: number = 20): Promise<any> {
    return await EventRepository.findByOrganizer(organizerId, page, limit);
  }

  async createEvent(data: CreateEventDTO, organizerId: number): Promise<any> {
    // Validate dates
    const startDate = new Date(data.start_at);
    const endDate = new Date(data.end_at);
    
    if (endDate < startDate) {
      throw new Error('end_at must be after start_at');
    }

    const eventData: Prisma.EventCreateInput = {
      title: data.title,
      description: data.description ?? '',
      category: data.category ?? 'general',
      venue: data.venue ?? 'TBD',
      address: data.address ?? '',
      city: data.city ?? '',
      country: data.country ?? '',
      start_at: startDate,
      end_at: endDate,
      timezone: data.timezone || 'UTC',
      status: (data.status as EventStatus) || EventStatus.draft,
      capacity: data.capacity,
      cover_image: data.cover_image,
      ordinary_price: data.ordinary_price,
      vip_price: data.vip_price,
      ordinary_capacity: data.ordinary_capacity,
      vip_capacity: data.vip_capacity,
      organizer: {
        connect: { id: BigInt(organizerId) }
      }
    };

    return await EventRepository.create(eventData);
  }

  async updateEvent(id: number, organizerId: number, data: UpdateEventDTO): Promise<any> {
    // Validate dates if provided
    if (data.start_at && data.end_at) {
      const startDate = new Date(data.start_at);
      const endDate = new Date(data.end_at);
      if (endDate < startDate) {
        throw new Error('end_at must be after start_at');
      }
    }

    // Check ownership
    const existing = await EventRepository.findById(id);
    if (!existing) {
      throw new Error('Event not found');
    }

    if (Number(existing.organizer_id) !== organizerId) {
      throw new Error('Event not owned by organizer');
    }

    const updateData: Prisma.EventUpdateInput = {};
    
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.category !== undefined) updateData.category = data.category;
    if (data.venue !== undefined) updateData.venue = data.venue;
    if (data.address !== undefined) updateData.address = data.address;
    if (data.city !== undefined) updateData.city = data.city;
    if (data.country !== undefined) updateData.country = data.country;
    if (data.start_at !== undefined) updateData.start_at = new Date(data.start_at);
    if (data.end_at !== undefined) updateData.end_at = new Date(data.end_at);
    if (data.timezone !== undefined) updateData.timezone = data.timezone;
    if (data.status !== undefined) updateData.status = data.status as EventStatus;
    if (data.capacity !== undefined) updateData.capacity = data.capacity;
    if (data.cover_image !== undefined) updateData.cover_image = data.cover_image;
    if (data.ordinary_price !== undefined) updateData.ordinary_price = data.ordinary_price;
    if (data.vip_price !== undefined) updateData.vip_price = data.vip_price;
    if (data.ordinary_capacity !== undefined) updateData.ordinary_capacity = data.ordinary_capacity;
    if (data.vip_capacity !== undefined) updateData.vip_capacity = data.vip_capacity;

    return await EventRepository.update(id, organizerId, updateData);
  }

  async deleteEvent(id: number, organizerId: number): Promise<any> {
    return await EventRepository.delete(id, organizerId);
  }

  async getEventStats(organizerId: number): Promise<{ totalEvents: number; upcomingEvents: number }> {
    const [totalEvents, upcomingEvents] = await Promise.all([
      EventRepository.countByOrganizer(organizerId),
      EventRepository.getUpcomingCount(organizerId)
    ]);

    return { totalEvents, upcomingEvents };
  }
}

export default new EventService();
