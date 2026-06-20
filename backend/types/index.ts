import { Event, Ticket, Order, HqAdmin, Organizer } from '@prisma/client';

// ==================== DTOs (Data Transfer Objects) ====================

// Event DTOs
export interface CreateEventDTO {
  title: string;
  description: string;
  start_at: Date | string;
  end_at: Date | string;
  venue: string;
  vip_price: number;
  ordinary_price: number;
  vip_capacity: number;
  ordinary_capacity: number;
  category?: string;
  banner_url?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
}

export interface UpdateEventDTO {
  title?: string;
  description?: string;
  start_at?: Date | string;
  end_at?: Date | string;
  venue?: string;
  vip_price?: number;
  ordinary_price?: number;
  vip_capacity?: number;
  ordinary_capacity?: number;
  category?: string;
  cover_image?: string;
  city?: string;
  address?: string;
  country?: string;
  timezone?: string;
  status?: string;
  capacity?: number;
}

// Order DTOs
export interface CreateOrderDTO {
  event_id: number;
  tickets: Array<{ type: 'ordinary' | 'vip'; quantity: number }>;
  buyer_email: string;
  buyer_name: string;
  buyer_phone?: string;
}

// Ticket DTOs
export interface CreateTicketDTO {
  orderId: number;
  eventId: number;
  ticketNumber: string;
  customerName: string;
  customerEmail: string;
  price: number;
}

// Auth DTOs
export interface RegisterHQAdminDTO {
  email: string;
  password: string;
  fullName: string;
}

export interface RegisterOrganizerDTO {
  email: string;
  password: string;
  organizationName: string;
  phoneNumber: string;
  organizationAddress?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

// Payment DTOs
export interface InitializePaymentDTO {
  orderId: number;
  amount: number;
  currency: string;
  description: string;
  callbackUrl: string;
  cancellationUrl: string;
  customerEmail: string;
  customerPhone: string;
}

export interface PesapalPaymentResponse {
  order_tracking_id: string;
  merchant_reference: string;
  redirect_url: string;
  error: string | null;
  status: string;
}

export interface PesapalWebhookPayload {
  OrderTrackingId: string;
  OrderMerchantReference: string;
  OrderNotificationType: string;
}

// ==================== Response Types ====================

export interface AuthResponse {
  token: string;
  admin?: Omit<HqAdmin, 'password_hash'>;
  organizer?: Omit<Organizer, 'password_hash'>;
}

export interface EventWithOrganizer extends Event {
  organizer: {
    id: number;
    name: string;
    business_name: string | null;
  };
}

export interface OrderWithDetails extends Order {
  event: Event;
  tickets: Ticket[];
}

export interface TicketStats {
  totalSold: number;
  totalRevenue: number;
  availableTickets: number;
}

export interface EventStats {
  totalEvents: number;
  upcomingEvents: number;
  totalTicketsSold: number;
  totalRevenue: number;
}

// ==================== Service Return Types ====================

export type ServiceResponse<T> = {
  success: true;
  data: T;
} | {
  success: false;
  error: string;
  statusCode?: number;
};

// ==================== Utility Types ====================

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;

export enum OrderStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

export enum TicketStatus {
  ACTIVE = 'ACTIVE',
  USED = 'USED',
  CANCELLED = 'CANCELLED'
}

export enum OrganizerStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED'
}
