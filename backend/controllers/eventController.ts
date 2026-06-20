import { Request, Response } from 'express';
import EventService from '../services/EventService';
import { CreateEventDTO, UpdateEventDTO } from '../types/index';

class EventController {
  async createEvent(req: Request, res: Response): Promise<void> {
    try {
      const organizerId = req.user?.id;

      if (!organizerId) {
        res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
        return;
      }

      const data = req.body as CreateEventDTO;

      const event = await EventService.createEvent(data, organizerId);

      res.status(201).json({
        status: 'success',
        message: 'Event created successfully',
        event,
      });
    } catch (error: any) {
      res.status(400).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async updateEvent(req: Request, res: Response): Promise<void> {
    try {
      const { eventId } = req.params;
      const data = req.body as UpdateEventDTO;
      const organizerId = req.user?.id;

      if (!organizerId) {
        res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
        return;
      }

      const event = await EventService.updateEvent(parseInt(eventId), organizerId, data);

      res.json({
        status: 'success',
        message: 'Event updated successfully',
        event,
      });
    } catch (error: any) {
      res.status(400).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getEvent(req: Request, res: Response): Promise<void> {
    try {
      const { eventId } = req.params;

      const event = await EventService.getPublicEvent(parseInt(eventId));

      if (!event) {
        res.status(404).json({
          status: 'error',
          message: 'Event not found',
        });
        return;
      }

      res.json({
        status: 'success',
        event,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getOrganizerEvents(req: Request, res: Response): Promise<void> {
    try {
      const organizerId = req.user?.id;

      if (!organizerId) {
        res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
        return;
      }

      const events = await EventService.listOrganizerEvents(organizerId);

      res.json({
        status: 'success',
        events,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getAllPublicEvents(_req: Request, res: Response): Promise<void> {
    try {
      const events = await EventService.listPublicEvents();

      res.json({
        status: 'success',
        events,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async deleteEvent(req: Request, res: Response): Promise<void> {
    try {
      const { eventId } = req.params;
      const organizerId = req.user?.id;

      if (!organizerId) {
        res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
        return;
      }

      const event = await EventService.deleteEvent(parseInt(eventId), organizerId);

      res.json({
        status: 'success',
        message: 'Event deleted successfully',
        event,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }

  async getEventStats(req: Request, res: Response): Promise<void> {
    try {
      const { eventId } = req.params;

      const stats = await EventService.getEventStats(parseInt(eventId));

      res.json({
        status: 'success',
        stats,
      });
    } catch (error: any) {
      res.status(500).json({
        status: 'error',
        message: error.message,
      });
    }
  }
}

export default new EventController();
