import { PrismaClient, HqAdmin, Organizer } from '@prisma/client';
import bcryptjs from 'bcryptjs';
import { RegisterHQAdminDTO, RegisterOrganizerDTO, LoginDTO } from '../types/index';
import { emailService } from '../utils/emailService';

const prisma = new PrismaClient();

class AuthService {
  // ==================== HQ Admin Auth ====================
  async registerHQAdmin(data: RegisterHQAdminDTO): Promise<HqAdmin> {
    const existingAdmin = await prisma.hqAdmin.findUnique({
      where: { email: data.email },
    });

    if (existingAdmin) {
      throw new Error('Email already registered');
    }

    const hashedPassword = await bcryptjs.hash(data.password, 10);

    const admin = await prisma.hqAdmin.create({
      data: {
        email: data.email,
        password_hash: hashedPassword,
        name: data.fullName,
      },
    });

    // Send welcome email
    await emailService.sendRegistrationEmail(
      admin.email,
      admin.name,
      'HQ Admin'
    );

    return admin;
  }

  async loginHQAdmin(data: LoginDTO): Promise<{ admin: Omit<HqAdmin, 'password_hash'> }> {
    const admin = await prisma.hqAdmin.findUnique({ where: { email: data.email } });

    if (!admin) throw new Error('Invalid credentials');

    const isPasswordValid = await bcryptjs.compare(data.password, admin.password_hash);
    if (!isPasswordValid) throw new Error('Invalid credentials');

    const { password_hash, ...adminWithoutPassword } = admin;
    return { admin: adminWithoutPassword };
  }

  // ==================== Organizer Auth ====================
  async registerOrganizer(data: RegisterOrganizerDTO): Promise<Organizer> {
    const existingOrganizer = await prisma.organizer.findUnique({
      where: { email: data.email },
    });

    if (existingOrganizer) {
      throw new Error('Email already registered');
    }

    const hashedPassword = await bcryptjs.hash(data.password, 10);

    const organizer = await prisma.organizer.create({
      data: {
        email: data.email,
        password_hash: hashedPassword,
        name: data.organizationName,
        business_name: data.organizationName,
        phone: data.phoneNumber,
        status: 'pending',
      },
    });

    // Send registration email to organizer
    await emailService.sendRegistrationEmail(
      organizer.email,
      organizer.name,
      'Organizer'
    );

    // Notify HQ admin about new organizer registration
    const admins = await prisma.hqAdmin.findMany();
    for (const admin of admins) {
      await emailService.sendOrganizerPendingApprovalEmail(admin.email, organizer);
    }

    return organizer;
  }

  async loginOrganizer(data: LoginDTO): Promise<{ organizer: Omit<Organizer, 'password_hash'> }> {
    const organizer = await prisma.organizer.findUnique({ where: { email: data.email } });

    if (!organizer) throw new Error('Invalid credentials');

    if (organizer.status !== 'approved') throw new Error('Your account is pending approval');

    const isPasswordValid = await bcryptjs.compare(data.password, organizer.password_hash);
    if (!isPasswordValid) throw new Error('Invalid credentials');

    const { password_hash, ...organizerWithoutPassword } = organizer;
    return { organizer: organizerWithoutPassword };
  }

  // ==================== Organizer Management (for HQ Admin) ====================
  async approveOrganizer(organizerId: number): Promise<Organizer> {
    const organizer = await prisma.organizer.update({
      where: { id: BigInt(organizerId) },
      data: { status: 'approved' },
    });

    // Send approval email
    await emailService.sendOrganizerApprovalEmail(organizer.email, organizer.name);

    return organizer;
  }

  async rejectOrganizer(organizerId: number, reason: string): Promise<Organizer> {
    const organizer = await prisma.organizer.update({
      where: { id: BigInt(organizerId) },
      data: { status: 'rejected' },
    });

    // Send rejection email
    await emailService.sendOrganizerRejectionEmail(organizer.email, organizer.name, reason);

    return organizer;
  }

  async getPendingOrganizers(): Promise<Organizer[]> {
    return prisma.organizer.findMany({
      where: { status: 'pending' },
    });
  }
}

export default new AuthService();
