import { Router } from 'express';
import organizerAuthController from '../controllers/organizerAuthController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/register', organizerAuthController.register);
router.post('/login', organizerAuthController.login);

// Organizer approval endpoints (HQ only)
router.get('/pending', authenticate, organizerAuthController.getPendingOrganizers);
router.patch('/:organizerId/approve', authenticate, organizerAuthController.approveOrganizer);
router.patch('/:organizerId/reject', authenticate, organizerAuthController.rejectOrganizer);

export default router;
