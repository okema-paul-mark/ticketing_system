import { prisma } from '../prisma/client';
import { Organizer } from '@prisma/client';

class OrganizerRepository {
  static async findByEmail(email: string): Promise<Organizer | null> {
    return await prisma.organizer.findUnique({ where: { email } });
  }

  static async findById(id: number): Promise<Organizer | null> {
    return await prisma.organizer.findUnique({ where: { id: BigInt(id) } });
  }

  static async findByStatus(status: string): Promise<Organizer[]> {
    return await prisma.organizer.findMany({
      where: { status },
      orderBy: { created_at: 'desc' }
    });
  }

  static async findAll(): Promise<Organizer[]> {
    return await prisma.organizer.findMany({
      orderBy: { created_at: 'desc' }
    });
  }

  static async create(data: { email: string; password_hash: string; name: string; business_name: string | null; phone: string | null; status?: string }): Promise<Organizer> {
    return await prisma.organizer.create({
      data: {
        email: data.email,
        password_hash: data.password_hash,
        name: data.name,
        business_name: data.business_name,
        phone: data.phone,
        status: data.status || 'pending'
      }
    });
  }

  static async approve(id: number, hqAdminId?: number): Promise<Organizer> {
    return await prisma.organizer.update({
      where: { id: BigInt(id) },
      data: {
        status: 'approved',
        approved_at: new Date(),
        approved_by: hqAdminId ? BigInt(hqAdminId) : null
      }
    });
  }

  static async reject(id: number): Promise<Organizer> {
    return await prisma.organizer.update({
      where: { id: BigInt(id) },
      data: { status: 'rejected' }
    });
  }

  static async updateStatus(id: number, status: string): Promise<Organizer> {
    return await prisma.organizer.update({
      where: { id: BigInt(id) },
      data: { status }
    });
  }

  static async count(status?: string): Promise<number> {
    return await prisma.organizer.count({
      where: status ? { status } : undefined
    });
  }
}

export default OrganizerRepository;
