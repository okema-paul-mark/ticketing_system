import OrderRepository from '../repositories/OrderRepository';
import EventRepository from '../repositories/EventRepository';
import TicketRepository from '../repositories/TicketRepository';
import { Prisma } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

interface TicketInput {
  type: 'ordinary' | 'vip';
  quantity: number;
}

interface CreateOrderDTO {
  event_id: number;
  tickets: TicketInput[];
  buyer_email: string;
  buyer_name: string;
}

// Generate unique order number
function generateOrderNumber(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `ORD-${timestamp}-${random}`;
}

class OrderService {
  async createOrder({ event_id, tickets, buyer_email, buyer_name }: CreateOrderDTO): Promise<any> {
    // Fetch event details
    const event = await EventRepository.findPublicWithOrganizer(event_id);

    if (!event) {
      throw new Error('Event not found');
    }

    // Calculate total and validate ticket types
    let totalAmount = 0;
    const orderItemsData: any[] = [];

    for (const ticket of tickets) {
      const { type, quantity } = ticket;

      let unitPrice = 0;
      if (type === 'ordinary' && event.ordinary_price) {
        unitPrice = Number(event.ordinary_price);
      } else if (type === 'vip' && event.vip_price) {
        unitPrice = Number(event.vip_price);
      } else {
        throw new Error(`Invalid ticket type: ${type} or ticket not available for this event`);
      }

      const subtotal = unitPrice * quantity;
      totalAmount += subtotal;

      orderItemsData.push({
        event_id: BigInt(event_id),
        ticket_type: type,
        quantity,
        unit_price: unitPrice,
        subtotal
      });
    }

    // Create order with order items
    const orderData: Prisma.OrderCreateInput = {
      order_number: generateOrderNumber(),
      user_email: buyer_email,
      user_name: buyer_name,
      event: {
        connect: { id: BigInt(event_id) }
      },
      total_amount: totalAmount,
      currency: 'UGX',
      status: 'completed', // Mark as completed (bypassing payment)
      payment_status: 'completed', // Mark payment as completed
      orderItems: {
        create: orderItemsData
      }
    };

    const order = await OrderRepository.create(orderData);

    // Generate tickets for the order
    const ticketsToCreate: Prisma.TicketCreateManyInput[] = [];
    
    for (const ticket of tickets) {
      for (let i = 0; i < ticket.quantity; i++) {
        ticketsToCreate.push({
          order_id: order.id,
          event_id: BigInt(event_id),
          ticket_code: uuidv4().toUpperCase().replace(/-/g, '').substring(0, 12),
          ticket_type: ticket.type,
          buyer_email: buyer_email,
          buyer_name: buyer_name,
          status: 'valid'
        });
      }
    }

    await TicketRepository.createBulk(ticketsToCreate);

    // Fetch the complete order with tickets
    const completeOrder = await OrderRepository.findById(Number(order.id));
    return completeOrder;
  }

  async getOrderById(id: number): Promise<any> {
    return await OrderRepository.findById(id);
  }

  async getOrderByNumber(orderNumber: string): Promise<any> {
    return await OrderRepository.findByOrderNumber(orderNumber);
  }

  async getOrders(buyer_email?: string, page: number = 1, limit: number = 10): Promise<any> {
    if (buyer_email) {
      return await OrderRepository.findByEmail(buyer_email, page, limit);
    }
    return await OrderRepository.findAll(page, limit);
  }

  async updateOrderStatus(id: number, status: string): Promise<any> {
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled', 'refunded'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    return await OrderRepository.updateStatus(id, status);
  }

  async updatePaymentStatus(id: number, paymentStatus: string, paymentReference?: string): Promise<any> {
    const validPaymentStatuses = ['pending', 'completed', 'failed', 'refunded'];
    if (!validPaymentStatuses.includes(paymentStatus)) {
      throw new Error(`Invalid payment status. Must be one of: ${validPaymentStatuses.join(', ')}`);
    }

    return await OrderRepository.updatePaymentStatus(id, paymentStatus, paymentReference);
  }

  async getOrderStats(eventId?: number): Promise<any> {
    return await OrderRepository.getOrderStats(eventId);
  }
}

export default new OrderService();
