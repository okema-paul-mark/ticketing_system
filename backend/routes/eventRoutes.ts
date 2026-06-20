import { Router } from 'express';
import eventController from '../controllers/eventController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Protected routes (Organizers only) - MUST come before dynamic routes
router.get('/organizer/events', authenticate, eventController.getOrganizerEvents);
router.post('/', authenticate, eventController.createEvent);
router.patch('/:eventId', authenticate, eventController.updateEvent);
router.delete('/:eventId', authenticate, eventController.deleteEvent);

// Public routes - specific routes before dynamic routes
router.get('/public', eventController.getAllPublicEvents);
router.get('/:eventId/stats', eventController.getEventStats);
router.get('/:eventId', eventController.getEvent);

export default router;
