import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import staffRoutes from './routes/staff.js';
import citizenRoutes from './routes/citizen.js';
import { connectDb } from './config/db.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1); // Trust Vercel's reverse proxy for rate-limiting

  // CLIENT_ORIGIN may be a comma-separated list (prod domain + Vercel previews).
  const allowed = env.clientOrigin.split(',').map((o) => o.trim().replace(/\/$/, '')).filter(Boolean);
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
  
  // Temporary Seed Route for Vercel
  app.get('/api/seed', async (req, res) => {
    try {
      const { User } = await import('./models/User.js');
      const { Member } = await import('./models/Member.js');
      const { Scheme } = await import('./models/Scheme.js');
      
      let debugInfo = [];
      try {
        await User.collection.dropIndexes();
        debugInfo.push("Successfully dropped all indexes.");
      } catch (e) {
        debugInfo.push("Failed to drop indexes: " + e.message);
      }
      
      const upsertUser = async (email, password, role) => {
        let u = await User.findOne({ email });
        if (!u) u = new User({ email, role });
        u.role = role; u.isActive = true;
        await u.setPassword(password);
        await u.save();
        return u;
      };

      const admin = await upsertUser('admin@panchayat.gov', 'admin1234', 'admin');
      await upsertUser('staff@panchayat.gov', 'staff1234', 'staff');
      const citizen = await upsertUser('citizen@panchayat.gov', 'citizen1234', 'citizen');

      await Member.findOneAndUpdate(
        { user: citizen._id },
        {
          user: citizen._id, name: 'Ravi Kumar', dob: new Date('1990-05-15'), gender: 'male',
          phone: '9000000000', address: { line: '12 Main Rd', village: 'Rampur', district: 'Krishna', pincode: '521001' },
          income: 80000, caste: 'OBC', registeredBy: admin._id,
        },
        { upsert: true }
      );

      await Scheme.findOneAndUpdate(
        { name: 'Low Income Housing Grant' },
        {
          name: 'Low Income Housing Grant', description: 'Housing assistance for low-income families.', isActive: true,
          requiredDocuments: ['aadhar', 'income_proof', 'residence_proof'], benefit: 'Up to Rs. 1,20,000 grant',
          eligibility: [ { field: 'income', op: 'lte', value: 100000, label: 'Annual income ≤ ₹1,00,000' }, { field: 'age', op: 'gte', value: 18, label: 'Age ≥ 18' } ],
          createdBy: admin._id,
        },
        { upsert: true }
      );
      res.json({ message: "Seed successful! You can now log in with the demo accounts.", debugInfo });
    } catch (err) {
      res.status(500).json({ error: err.message, debugInfo });
    }
  });
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/staff', staffRoutes);
  app.use('/api/citizen', citizenRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

const app = createApp();
let dbReady;

// Vercel serverless entry point
export default async function handler(req, res) {
  dbReady ||= connectDb(); // cache the promise -> one connect per warm instance
  await dbReady;
  return app(req, res);
}
