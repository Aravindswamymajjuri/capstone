import { Application } from '../models/Application.js';
import { Member } from '../models/Member.js';
import { Scheme } from '../models/Scheme.js';
import { ApiError } from '../middleware/errorHandler.js';
import { checkEligibility } from '../services/eligibility.js';
import { audit } from '../services/audit.js';

// Never send file bytes back in JSON — strip the buffer, keep the metadata.
const leanDoc = (d) => ({ type: d.type, originalName: d.originalName, mimeType: d.mimeType, size: d.size });
const leanApp = (app) => ({ ...app.toObject(), documents: (app.documents || []).map(leanDoc) });

// Resolve the Member owned by the logged-in citizen.
async function ownMember(userId) {
  const member = await Member.findOne({ user: userId });
  if (!member) throw new ApiError(404, 'NO_MEMBER', 'No member profile linked to this account');
  return member;
}

// Citizen applies. Eligibility is checked server-side, not trusted from the client.
export async function apply(req, res) {
  const member = await ownMember(req.user.id);
  const scheme = await Scheme.findOne({ _id: req.body.schemeId, isActive: true });
  if (!scheme) throw new ApiError(404, 'NOT_FOUND', 'Active scheme not found');

  const { eligible, reasons } = checkEligibility(member, scheme);
  if (!eligible) throw new ApiError(400, 'INELIGIBLE', 'You do not meet the eligibility criteria', reasons);

  // Each uploaded file's fieldname is the required-document type (see upload.any()).
  // File bytes are stored directly in the document.
  const documents = (req.files || []).map((f) => ({
    type: f.fieldname,
    data: f.buffer,
    originalName: f.originalname,
    mimeType: f.mimetype,
    size: f.size,
  }));

  // Every document the scheme requires must be provided.
  const provided = new Set(documents.map((d) => d.type));
  const missing = (scheme.requiredDocuments || []).filter((d) => !provided.has(d));
  if (missing.length) throw new ApiError(400, 'MISSING_DOCUMENTS', 'Required documents missing', { missing });

  const app = new Application({ member: member._id, scheme: scheme._id, documents });
  app.transition('submitted', req.user.id, 'Application submitted');
  await app.save();
  await audit(req, 'application.submitted', { targetType: 'Application', targetId: app._id });
  res.status(201).json(leanApp(app)); // strip buffers from the response
}

// Citizen: own applications only.
export async function myApplications(req, res) {
  const member = await Member.findOne({ user: req.user.id });
  if (!member) return res.json([]);
  
  const apps = await Application.find({ member: member._id }).populate('scheme', 'name').sort({ createdAt: -1 });
  res.json(apps);
}

// Staff review: submitted -> under_review -> forwarded. Cannot approve.
export async function reviewApplication(req, res) {
  const app = await Application.findById(req.params.id);
  if (!app) throw new ApiError(404, 'NOT_FOUND', 'Application not found');
  if (['approved', 'rejected'].includes(app.status)) {
    throw new ApiError(409, 'CLOSED', 'Application already decided');
  }
  app.transition(req.body.status, req.user.id, req.body.remarks);
  await app.save();
  await audit(req, `application.${req.body.status}`, { targetType: 'Application', targetId: app._id });
  res.json(app);
}

// Admin decision: approve/reject. Only forwarded applications can be decided.
export async function decideApplication(req, res) {
  const app = await Application.findById(req.params.id);
  if (!app) throw new ApiError(404, 'NOT_FOUND', 'Application not found');
  if (app.status !== 'forwarded') {
    throw new ApiError(409, 'NOT_FORWARDED', 'Only forwarded applications can be approved/rejected');
  }
  app.transition(req.body.status, req.user.id, req.body.remarks);
  await app.save();
  await audit(req, `application.${req.body.status}`, { targetType: 'Application', targetId: app._id, meta: { remarks: req.body.remarks } });
  res.json(app);
}

// Serve one submitted document inline (staff/admin preview before deciding).
// select('+documents.data') pulls the buffer that is excluded by default.
export async function serveApplicationDocument(req, res) {
  const app = await Application.findById(req.params.id).select('+documents.data');
  if (!app) throw new ApiError(404, 'NOT_FOUND', 'Application not found');
  const doc = app.documents[Number(req.params.idx)];
  if (!doc || !doc.data) throw new ApiError(404, 'NOT_FOUND', 'Document not found');
  if (doc.mimeType) res.type(doc.mimeType); // inline preview (PDF/image)
  res.send(doc.data);
}

// Staff/Admin list — filter by status for the review queue.
export async function listApplications(req, res) {
  const filter = req.query.status ? { status: req.query.status } : {};
  const apps = await Application.find(filter)
    .populate('scheme', 'name')
    .populate('member', 'name address')
    .populate('history.by', 'email role') // so admin sees who made each remark
    .sort({ createdAt: -1 })
    .limit(100);
  res.json(apps);
}
