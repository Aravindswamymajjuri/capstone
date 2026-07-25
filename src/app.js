import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import staffRoutes from './routes/staff.js';
import citizenRoutes from './routes/citizen.js';

export function createApp() {
  const app = express();

  // CLIENT_ORIGIN may be a comma-separated list (prod domain + Vercel previews).
  const allowed = env.clientOrigin.split(',').map((o) => o.trim()).filter(Boolean);
  app.use(cors({
    origin(origin, cb) {
      // allow non-browser tools (no Origin) and any allow-listed origin
      if (!origin || allowed.includes(origin)) return cb(null, true);
      cb(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/staff', staffRoutes);
  app.use('/api/citizen', citizenRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
