import { Family } from '../models/Family.js';
import { Member } from '../models/Member.js';
import { Counter } from '../models/Counter.js';
import { ApiError } from '../middleware/errorHandler.js';
import { audit } from '../services/audit.js';

export async function createFamily(req, res) {
  const seq = await Counter.next('family'); // atomic -> no duplicate codes
  const code = `FAM${String(seq).padStart(5, '0')}`;
  const family = await Family.create({ ...req.body, code, createdBy: req.user.id });
  await audit(req, 'family.created', { targetType: 'Family', targetId: family._id, meta: { code } });
  res.status(201).json(family);
}

export async function listFamilies(req, res) {
  const filter = {};
  if (req.query.q) {
    const rx = { $regex: req.query.q, $options: 'i' };
    filter.$or = [{ name: rx }, { code: rx }, { 'address.village': rx }];
  }
  const families = await Family.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  // attach member counts in one grouped query
  const counts = await Member.aggregate([
    { $match: { family: { $ne: null } } },
    { $group: { _id: '$family', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json(families.map((f) => ({ ...f, memberCount: countMap[String(f._id)] || 0 })));
}

export async function getFamily(req, res) {
  const family = await Family.findById(req.params.id).lean();
  if (!family) throw new ApiError(404, 'NOT_FOUND', 'Family not found');
  const members = await Member.find({ family: family._id }).sort({ createdAt: 1 });
  res.json({ ...family, members });
}
