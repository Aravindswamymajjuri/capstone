import PDFDocument from 'pdfkit';
import { User } from '../models/User.js';
import { Member } from '../models/Member.js';
import { Application } from '../models/Application.js';
import { Certificate } from '../models/Certificate.js';
import { Scheme } from '../models/Scheme.js';
import { AuditLog } from '../models/AuditLog.js';
import { ApiError } from '../middleware/errorHandler.js';
import { audit } from '../services/audit.js';

// --- User management (admin creates staff/admin; citizens self-register) ---
export async function createUser(req, res) {
  const { email, password, role } = req.body;
  if (await User.exists({ email })) throw new ApiError(409, 'DUPLICATE', 'Email already registered');
  const user = new User({ email, role });
  await user.setPassword(password);
  await user.save();
  await audit(req, 'user.created', { targetType: 'User', targetId: user._id, meta: { role } });
  res.status(201).json(user.toSafeJSON());
}

export async function listUsers(_req, res) {
  res.json((await User.find().sort({ createdAt: -1 })).map((u) => u.toSafeJSON()));
}

// Deactivate and/or reset password.
export async function updateUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'NOT_FOUND', 'User not found');
  if (typeof req.body.isActive === 'boolean') {
    user.isActive = req.body.isActive;
    if (!req.body.isActive) user.refreshTokenHash = null; // force logout on deactivate
  }
  if (req.body.password) await user.setPassword(req.body.password);
  await user.save();
  await audit(req, 'user.updated', { targetType: 'User', targetId: user._id, meta: { isActive: user.isActive } });
  res.json(user.toSafeJSON());
}

// --- Reports via aggregation pipeline (not manual counting) ---
export async function dashboardStats(_req, res) {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [members, pendingApps, certsThisMonth, activeSchemes, appsByStatus] = await Promise.all([
    Member.estimatedDocumentCount(),
    Application.countDocuments({ status: { $in: ['submitted', 'under_review', 'forwarded'] } }),
    Certificate.countDocuments({ createdAt: { $gte: startOfMonth } }),
    Scheme.countDocuments({ isActive: true }),
    // pipeline: group applications by status -> [{ _id: 'approved', count: n }, ...]
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  res.json({
    totalMembers: members,
    pendingApplications: pendingApps,
    certificatesThisMonth: certsThisMonth,
    activeSchemes,
    applicationsByStatus: Object.fromEntries(appsByStatus.map((r) => [r._id, r.count])),
  });
}

// Monthly report: new members + certificates issued, bucketed by month via aggregation.
export async function monthlyReport(req, res) {
  const months = Math.min(Number(req.query.months) || 6, 24);
  const since = new Date();
  since.setMonth(since.getMonth() - months);

  const bucket = (model) =>
    model.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.y': 1, '_id.m': 1 } },
    ]);

  const [newMembers, certs] = await Promise.all([bucket(Member), bucket(Certificate)]);
  const key = (r) => `${r._id.y}-${String(r._id.m).padStart(2, '0')}`;
  const map = {};
  newMembers.forEach((r) => (map[key(r)] = { month: key(r), newMembers: r.count, certificates: 0 }));
  certs.forEach((r) => {
    map[key(r)] ||= { month: key(r), newMembers: 0, certificates: 0 };
    map[key(r)].certificates = r.count;
  });
  const rows = Object.values(map).sort((a, b) => a.month.localeCompare(b.month));

  if (req.query.format === 'csv') {
    const csv = ['month,newMembers,certificates', ...rows.map((r) => `${r.month},${r.newMembers},${r.certificates}`)].join('\n');
    res.header('Content-Type', 'text/csv').attachment('monthly-report.csv').send(csv);
    return;
  }
  if (req.query.format === 'pdf') {
    res.header('Content-Type', 'application/pdf').attachment('monthly-report.pdf');
    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);
    doc.fontSize(16).text('Panchayat — Monthly Report', { align: 'center' }).moveDown();
    doc.fontSize(10).text('Month'.padEnd(16) + 'New Members'.padEnd(16) + 'Certificates');
    rows.forEach((r) => doc.text(String(r.month).padEnd(16) + String(r.newMembers).padEnd(16) + r.certificates));
    doc.end();
    return;
  }
  res.json(rows);
}

export async function auditLog(req, res) {
  const limit = Math.min(Number(req.query.limit) || 100, 500);
  res.json(await AuditLog.find().sort({ at: -1 }).limit(limit).populate('actor', 'email role'));
}
