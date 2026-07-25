import { Member } from '../models/Member.js';
import { Family } from '../models/Family.js';
import { ApiError } from '../middleware/errorHandler.js';
import { audit } from '../services/audit.js';

// Duplicate detection before insert: same name + DOB + pincode.
export async function createMember(req, res) {
  const { name, dob, address, family: familyId } = req.body;
  const dup = await Member.findOne({
    name,
    dob,
    'address.pincode': address.pincode,
  });
  if (dup) throw new ApiError(409, 'DUPLICATE', 'A member with this name, DOB and pincode already exists', { existingId: dup._id });

  // Validate the family link before creating the member.
  let family = null;
  if (familyId) {
    family = await Family.findById(familyId);
    if (!family) throw new ApiError(404, 'NOT_FOUND', 'Family not found');
  }

  const member = await Member.create({ ...req.body, user: req.body.userId || null, registeredBy: req.user.id });

  // First 'head' added to a family with no head yet becomes the head of record.
  if (family && member.relation === 'head' && !family.headMember) {
    family.headMember = member._id;
    await family.save();
  }

  await audit(req, 'member.created', { targetType: 'Member', targetId: member._id, meta: { family: familyId } });
  res.status(201).json(member);
}

// Update with change history — record every changed field, no silent overwrite.
export async function updateMember(req, res) {
  const member = await Member.findById(req.params.id);
  if (!member) throw new ApiError(404, 'NOT_FOUND', 'Member not found');

  for (const [field, newValue] of Object.entries(req.body)) {
    if (field === 'userId') continue;
    const oldValue = member[field];
    if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      member.changeHistory.push({ field, oldValue, newValue, changedBy: req.user.id });
      member[field] = newValue;
    }
  }
  await member.save();
  await audit(req, 'member.updated', { targetType: 'Member', targetId: member._id });
  res.json(member);
}

// Admin: search all members. Staff: same handler, both are allowed to list.
export async function listMembers(req, res) {
  const { q, pincode } = req.query;
  const filter = {};
  if (q) filter.name = { $regex: q, $options: 'i' };
  if (pincode) filter['address.pincode'] = pincode;
  const members = await Member.find(filter).sort({ createdAt: -1 }).limit(100);
  res.json(members);
}

export async function getMember(req, res) {
  const member = await Member.findById(req.params.id);
  if (!member) throw new ApiError(404, 'NOT_FOUND', 'Member not found');
  res.json(member);
}

// Store an uploaded document's bytes in the DB (multer already validated type/size).
export async function uploadDocument(req, res) {
  const member = await Member.findById(req.params.id);
  if (!member) throw new ApiError(404, 'NOT_FOUND', 'Member not found');
  if (!req.file) throw new ApiError(400, 'NO_FILE', 'No file uploaded');
  member.documents.push({
    type: req.body.type || 'other',
    data: req.file.buffer,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedBy: req.user.id,
  });
  await member.save();
  await audit(req, 'member.document_uploaded', { targetType: 'Member', targetId: member._id });
  const d = member.documents.at(-1);
  res.status(201).json({ type: d.type, originalName: d.originalName, mimeType: d.mimeType, size: d.size }); // no buffer
}

// Serve a member's stored document inline.
export async function serveMemberDocument(req, res) {
  const member = await Member.findById(req.params.id).select('+documents.data');
  if (!member) throw new ApiError(404, 'NOT_FOUND', 'Member not found');
  const doc = member.documents.id(req.params.docId);
  if (!doc || !doc.data) throw new ApiError(404, 'NOT_FOUND', 'Document not found');
  if (doc.mimeType) res.type(doc.mimeType);
  res.send(doc.data);
}
