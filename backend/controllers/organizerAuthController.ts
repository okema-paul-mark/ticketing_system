import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import AuthService from '../services/AuthService';
import { RegisterOrganizerDTO, LoginDTO } from '../types/index';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('JWT_SECRET environment variable is not set');

class OrganizerAuthController {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, organizationName, phoneNumber, organizationAddress } =
        req.body as RegisterOrganizerDTO;

      if (!email || !password || !organizationName || !phoneNumber) {
        res.status(400).json({
          status: 'error',
          message: 'Email, password, organizationName, and phoneNumber are required',
        });
        return;
      }

      const organizer = await AuthService.registerOrganizer({
        email, password, organizationName, phoneNumber, organizationAddress,
      });

      res.status(201).json({
        status: 'success',
        message: 'Organizer registered successfully. Pending approval from HQ',
        organizer: {
          id: organizer.id,
          email: organizer.email,
          business_name: organizer.business_name,
          phone: organizer.phone,
          status: organizer.status,
        },
      });
    } catch (error: any) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body as LoginDTO;

      if (!email || !password) {
        res.status(400).json({ status: 'error', message: 'Email and password are required' });
        return;
      }

      const { organizer } = await AuthService.loginOrganizer({ email, password });

      const token = jwt.sign(
        { id: String(organizer.id), email: organizer.email, role: 'ORGANIZER' },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        status: 'success',
        message: 'Login successful',
        token,
        organizer,
      });
    } catch (error: any) {
      res.status(401).json({ status: 'error', message: error.message });
    }
  }

  async getPendingOrganizers(req: Request, res: Response): Promise<void> {
    try {
      if (req.user?.role !== 'HQ_ADMIN') {
        res.status(403).json({ status: 'error', message: 'Forbidden: Only HQ Admin can access this' });
        return;
      }
      const organizers = await AuthService.getPendingOrganizers();
      res.json({ status: 'success', data: organizers });
    } catch (error: any) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }

  async approveOrganizer(req: Request, res: Response): Promise<void> {
    try {
      if (req.user?.role !== 'HQ_ADMIN') {
        res.status(403).json({ status: 'error', message: 'Forbidden: Only HQ Admin can access this' });
        return;
      }
      const { organizerId } = req.params;
      const organizer = await AuthService.approveOrganizer(parseInt(organizerId));
      res.json({ status: 'success', message: 'Organizer approved successfully', organizer });
    } catch (error: any) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }

  async rejectOrganizer(req: Request, res: Response): Promise<void> {
    try {
      if (req.user?.role !== 'HQ_ADMIN') {
        res.status(403).json({ status: 'error', message: 'Forbidden: Only HQ Admin can access this' });
        return;
      }
      const { organizerId } = req.params;
      const { reason } = req.body as { reason: string };
      if (!reason) {
        res.status(400).json({ status: 'error', message: 'Rejection reason is required' });
        return;
      }
      const organizer = await AuthService.rejectOrganizer(parseInt(organizerId), reason);
      res.json({ status: 'success', message: 'Organizer rejected successfully', organizer });
    } catch (error: any) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }
}

export default new OrganizerAuthController();