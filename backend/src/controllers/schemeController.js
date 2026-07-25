import { Scheme } from '../models/Scheme.js';
import { Member } from '../models/Member.js';
import { ApiError } from '../middleware/errorHandler.js';
import { checkEligibility } from '../services/eligibility.js';
import { audit } from '../services/audit.js';

// Admin CRUD
export async function createScheme(req, res) {
  const scheme = await Scheme.create({ ...req.body, createdBy: req.user.id });
  await audit(req, 'scheme.created', { targetType: 'Scheme', targetId: scheme._id });
  res.status(201).json(scheme);
}
export async function updateScheme(req, res) {
  const scheme = await Scheme.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!scheme) throw new ApiError(404, 'NOT_FOUND', 'Scheme not found');
  await audit(req, 'scheme.updated', { targetType: 'Scheme', targetId: scheme._id });
  res.json(scheme);
}
export async function deactivateScheme(req, res) {
  const scheme = await Scheme.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!scheme) throw new ApiError(404, 'NOT_FOUND', 'Scheme not found');
  await audit(req, 'scheme.deactivated', { targetType: 'Scheme', targetId: scheme._id });
  res.json(scheme);
}

// Admin sees all; citizens see active only (enforced by the route that calls this).
export async function listSchemes(req, res) {
  const filter = req.query.activeOnly === 'true' ? { isActive: true } : {};
  res.json(await Scheme.find(filter).sort({ name: 1 }));
}

// Citizen view: active schemes annotated with THIS citizen's eligibility.
export async function listSchemesForCitizen(req, res) {
  const member = await Member.findOne({ user: req.user.id });
  const schemes = await Scheme.find({ isActive: true }).sort({ name: 1 });
  const out = schemes.map((s) => ({
    ...s.toObject(),
    ...(member ? checkEligibility(member, s) : { eligible: false, reasons: [] }),
  }));
  res.json(out);
}
