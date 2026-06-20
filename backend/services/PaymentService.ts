import { PrismaClient, OrderStatus, TicketStatus } from '@prisma/client';
import { InitializePaymentDTO, PesapalPaymentResponse, PesapalWebhookPayload } from '../types/index';
import { pesapalService } from '../utils/pesapalService';
import OrderRepository from '../repositories/OrderRepository';

const prisma = new PrismaClient();

class PaymentService {
  async initializePayment(data: InitializePaymentDTO): Promise<PesapalPaymentResponse> {
    const order = await OrderRepository.findById(data.orderId);
    if (!order) {
      throw new Error('Order not found');
    }

    // Ensure amount matches order total
    if (data.amount && data.amount !== Number(order.total_amount)) {
      throw new Error('Amount mismatch with order total');
    }

    const merchantReference = `order-${order.id}-${Date.now()}`;

    const pesapalPayment = await pesapalService.initializePayment({
      merchantReference,
      amount: Number(order.total_amount),
      currency: data.currency || 'UGX',
      description: data.description || `Order ${order.id}`,
      callbackUrl: data.callbackUrl,
      cancellationUrl: data.cancellationUrl,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      customerFirstName: data.customerEmail.split('@')[0],
    });

    await prisma.order.update({
      where: { id: BigInt(order.id) },
      data: {
        payment_reference: pesapalPayment.order_tracking_id,
        payment_status: 'pending',
        status: OrderStatus.pending,
      },
    });

    return {
      ...pesapalPayment,
      merchant_reference: merchantReference,
    };
  }

  async handleWebhookPayment(payload: PesapalWebhookPayload) {
    const paymentStatus = await pesapalService.getPaymentStatus(payload.OrderTrackingId);

    const order = await prisma.order.findFirst({
      where: { payment_reference: payload.OrderTrackingId },
    });

    if (!order) {
      throw new Error('Order not found for payment');
    }

    const isCompleted = (paymentStatus.status || '').toUpperCase() === 'COMPLETED';

    await prisma.order.update({
      where: { id: order.id },
      data: {
        payment_status: isCompleted ? 'completed' : 'failed',
        payment_reference: paymentStatus.reference || payload.OrderTrackingId,
        status: isCompleted ? OrderStatus.confirmed : OrderStatus.cancelled,
      },
    });

    if (isCompleted) {
      await this.generateTickets(Number(order.id));
    }

    return OrderRepository.findById(Number(order.id));
  }

  private async generateTickets(orderId: number): Promise<void> {
    const order = await OrderRepository.findById(orderId);
    if (!order) throw new Error('Order not found');

    if (!order.orderItems || order.orderItems.length === 0) return;

    for (const item of order.orderItems) {
      for (let i = 0; i < item.quantity; i++) {
        const ticketCode = this.generateTicketCode();
        await prisma.ticket.create({
          data: {
            order_id: BigInt(order.id),
            ticket_code: ticketCode,
            buyer_email: order.user_email,
            buyer_name: order.user_name,
            event_id: BigInt(item.event_id),
            ticket_type: item.ticket_type,
            status: TicketStatus.valid,
          },
        });
      }
    }
  }

  private generateTicketCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 10; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  async refundPayment(orderId: number, reason: string) {
    const order = await OrderRepository.findById(orderId);
    if (!order) throw new Error('Order not found');

    if (order.payment_status !== 'completed') {
      throw new Error('Only completed payments can be refunded');
    }

    if (order.payment_reference) {
      await pesapalService.requestRefund(order.payment_reference, reason);
    }

    await prisma.order.update({
      where: { id: BigInt(order.id) },
      data: {
        payment_status: 'refunded',
        status: OrderStatus.refunded,
      },
    });

    return OrderRepository.findById(orderId);
  }
}

export default new PaymentService();
