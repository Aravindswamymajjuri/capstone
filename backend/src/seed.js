import './config/loadEnv.js';
import { connectDb } from './config/db.js';
import { User } from './models/User.js';
import { Member } from './models/Member.js';
import { Scheme } from './models/Scheme.js';
import mongoose from 'mongoose';

// Demo data for the capstone. Idempotent: upserts by email/name.
async function upsertUser(email, password, role) {
  let u = await User.findOne({ email });
  if (!u) u = new User({ email, role });
  u.role = role;
  u.isActive = true;
  await u.setPassword(password);
  await u.save();
  return u;
}

await connectDb();

const admin = await upsertUser('admin@panchayat.gov', 'admin1234', 'admin');
await upsertUser('staff@panchayat.gov', 'staff1234', 'staff');
const citizen = await upsertUser('citizen@panchayat.gov', 'citizen1234', 'citizen');

// Link a member profile to the citizen login.
await Member.findOneAndUpdate(
  { user: citizen._id },
  {
    user: citizen._id,
    name: 'Ravi Kumar',
    dob: new Date('1990-05-15'),
    gender: 'male',
    phone: '9000000000',
    address: { line: '12 Main Rd', village: 'Rampur', district: 'Krishna', pincode: '521001' },
    income: 80000,
    caste: 'OBC',
    registeredBy: admin._id,
  },
  { upsert: true }
);

await Scheme.findOneAndUpdate(
  { name: 'Low Income Housing Grant' },
  {
    name: 'Low Income Housing Grant',
    description: 'Housing assistance for low-income families.',
    isActive: true,
    requiredDocuments: ['aadhar', 'income_proof', 'residence_proof'],
    benefit: 'Up to Rs. 1,20,000 grant',
    eligibility: [
      { field: 'income', op: 'lte', value: 100000, label: 'Annual income ≤ ₹1,00,000' },
      { field: 'age', op: 'gte', value: 18, label: 'Age ≥ 18' },
    ],
    createdBy: admin._id,
  },
  { upsert: true }
);

console.log('Seed complete. Demo logins:');
console.log('  admin@panchayat.gov / admin1234');
console.log('  staff@panchayat.gov / staff1234');
console.log('  citizen@panchayat.gov / citizen1234');
await mongoose.disconnect();
