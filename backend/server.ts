import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import 'dotenv/config';

import hqAuthRoutes from './routes/hqAuthRoutes';
import organizerAuthRoutes from './routes/organizerAuthRoutes';
import eventRoutes from './routes/eventRoutes';
import orderRoutes from './routes/orderRoutes';
import ticketRoutes from './routes/ticketRoutes';
import paymentRoutes from './routes/paymentRoutes';

const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;

// Ensure BigInt values can be serialized to JSON
// eslint-disable-next-line no-extend-native
(BigInt.prototype as any).toJSON = function toJSON() {
  return this.toString();
};

// Allowed origins for CORS
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5175',
];

function createServer(): Application {
  const app = express();

  // CORS middleware
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }));

  // Body parsing middleware
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  // Logging middleware
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    
    // Log request
    console.log(`\n[${new Date().toISOString()}] ${req.method} ${req.url}`);
    if (Object.keys(req.query).length > 0) {
      console.log('Query:', req.query);
    }
    if (req.body && Object.keys(req.body).length > 0) {
      console.log('Body:', JSON.stringify(req.body, null, 2));
    }
    if (req.headers.authorization) {
      console.log('Auth: Bearer token present');
    }

    // Log response
    res.on('finish', () => {
      const duration = Date.now() - start;
      const statusColor = res.statusCode >= 400 ? '\x1b[31m' : res.statusCode >= 300 ? '\x1b[33m' : '\x1b[32m';
      console.log(`${statusColor}${res.statusCode}\x1b[0m ${req.method} ${req.url} - ${duration}ms`);
    });

    next();
  });

  // Health check route
  app.get('/', (_req: Request, res: Response) => {
    res.json({
      message: 'Welcome to Bookutu API',
      version: '1.0.0',
      endpoints: {
        admin: {
          register: 'POST /api/hq/register',
          login: 'POST /api/hq/login',
        },
        organizer: {
          register: 'POST /api/organizer/register',
          login: 'POST /api/organizer/login',
        },
      },
    });
  });

  // Register routes
  app.use('/api/hq', hqAuthRoutes);
  app.use('/api/organizer', organizerAuthRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/tickets', ticketRoutes);
  app.use('/api/payments', paymentRoutes);

  // Not found handler
  app.use('*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Route not found' });
  });

  // Error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong!' });
  });

  return app;
}

function start(): void {
  try {
    const app = createServer();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

start();
