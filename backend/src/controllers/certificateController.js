import { Certificate } from '../models/Certificate.js';
import { Member } from '../models/Member.js';
import { ApiError } from '../middleware/errorHandler.js';
import { renderCertificatePdf } from '../services/pdf.js';
import { audit } from '../services/audit.js';

const serial = (type) => `${type.toUpperCase().slice(0, 3)}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

// The response never includes the PDF bytes — only metadata.
const leanCert = (c) => {
  const { pdfData, ...rest } = c.toObject();
  return rest;
};

// Staff generates a certificate; data is snapshotted from member so it stays stable.
export async function generateCertificate(req, res) {
  const { memberId, type } = req.body;
  const member = await Member.findById(memberId);
  if (!member) throw new ApiError(404, 'NOT_FOUND', 'Member not found');

  const cert = new Certificate({
    member: member._id,
    type,
    serial: serial(type),
    data: {
      name: member.name,
      dob: member.dob,
      address: [member.address?.line, member.address?.village, member.address?.district].filter(Boolean).join(', '),
      income: member.income,
    },
    issuedBy: req.user.id,
  });
  cert.pdfData = await renderCertificatePdf(cert, member); // PDF bytes stored in DB
  await cert.save();
  await audit(req, 'certificate.generated', { targetType: 'Certificate', targetId: cert._id });
  res.status(201).json(leanCert(cert));
}

// Admin reissue: clone data, mark provenance, regenerate PDF.
export async function reissueCertificate(req, res) {
  const original = await Certificate.findById(req.params.id).populate('member');
  if (!original) throw new ApiError(404, 'NOT_FOUND', 'Certificate not found');
  const cert = new Certificate({
    member: original.member._id,
    type: original.type,
    serial: serial(original.type),
    data: original.data,
    issuedBy: req.user.id,
    reissuedFrom: original._id,
  });
  cert.pdfData = await renderCertificatePdf(cert, original.member);
  await cert.save();
  await audit(req, 'certificate.reissued', { targetType: 'Certificate', targetId: cert._id, meta: { from: original._id } });
  res.status(201).json(leanCert(cert));
}

export async function listCertificates(req, res) {
  const filter = req.query.memberId ? { member: req.query.memberId } : {};
  // pdfData is select:false, so list responses are already free of the blobs.
  res.json(await Certificate.find(filter).sort({ createdAt: -1 }).limit(100));
}

// Download — reads the PDF bytes from the DB. Ownership enforced for citizens.
export async function downloadCertificate(req, res) {
  const cert = await Certificate.findById(req.params.id).select('+pdfData');
  if (!cert || !cert.pdfData) throw new ApiError(404, 'NOT_FOUND', 'Certificate PDF not found');
  // citizen ownership check
  if (req.user.role === 'citizen') {
    const member = await Member.findById(cert.member);
    if (String(member?.user) !== req.user.id) throw new ApiError(403, 'FORBIDDEN', 'Not your certificate');
  }
  res.type('application/pdf').set('Content-Disposition', `attachment; filename="${cert.serial}.pdf"`).send(cert.pdfData);
}
