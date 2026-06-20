import { prisma } from '../prisma/client';
import { HqAdmin } from '@prisma/client';

class HQAdminRepository {
  static async findByEmail(email: string): Promise<HqAdmin | null> {
    return await prisma.hqAdmin.findUnique({ where: { email } });
  }

  static async findById(id: number): Promise<HqAdmin | null> {
    return await prisma.hqAdmin.findUnique({ where: { id: BigInt(id) } });
  }

  static async create(data: { email: string; password_hash: string; name: string }): Promise<HqAdmin> {
    return await prisma.hqAdmin.create({
      data: {
        email: data.email,
        password_hash: data.password_hash,
        name: data.name
      }
    });
  }

  static async findAll(): Promise<HqAdmin[]> {
    return await prisma.hqAdmin.findMany({
      orderBy: { created_at: 'desc' }
    });
  }
}

export default HQAdminRepository;
