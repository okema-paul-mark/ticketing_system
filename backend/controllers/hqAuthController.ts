import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import AuthService from '../services/AuthService';
import { RegisterHQAdminDTO, LoginDTO } from '../types/index';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error('JWT_SECRET environment variable is not set');

class HQAuthController {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, fullName } = req.body as RegisterHQAdminDTO;

      if (!email || !password || !fullName) {
        res.status(400).json({
          status: 'error',
          message: 'Email, password, and fullName are required',
        });
        return;
      }

      const admin = await AuthService.registerHQAdmin({ email, password, fullName });

      const token = jwt.sign(
        { id: String(admin.id), email: admin.email, role: 'HQ_ADMIN' },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        status: 'success',
        message: 'HQ Admin registered successfully',
        token,
        admin: { id: admin.id, email: admin.email, name: admin.name },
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

      const { admin } = await AuthService.loginHQAdmin({ email, password });

      const token = jwt.sign(
        { id: String(admin.id), email: admin.email, role: 'HQ_ADMIN' },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        status: 'success',
        message: 'Login successful',
        token,
        admin,
      });
    } catch (error: any) {
      res.status(401).json({ status: 'error', message: error.message });
    }
  }
}

export default new HQAuthController();