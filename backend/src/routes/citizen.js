import { Router } from 'express';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { upload } from '../middleware/upload.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../middleware/errorHandler.js';
import { Member } from '../models/Member.js';
import { applicationCreateSchema, aiAskSchema } from '../validators/index.js';
import { listSchemesForCitizen } from '../controllers/schemeController.js';
import { apply, myApplications } from '../controllers/applicationController.js';
import { downloadCertificate, listCertificates } from '../controllers/certificateController.js';
import { citizenAsk } from '../controllers/aiController.js';
import { Certificate } from '../models/Certificate.js';

const router = Router();
router.use(verifyToken, requireRole(['citizen']));

// Own profile only — ownership is the query filter, never a param the client controls.
router.get('/me', asyncHandler(async (req, res) => {
  const member = await Member.findOne({ user: req.user.id });
  res.json({ member });
}));

router.get('/schemes', asyncHandler(listSchemesForCitizen));
// upload.any() parses multipart; each file's fieldname is its document type.
router.post('/applications', upload.any(), validate(applicationCreateSchema), asyncHandler(apply));
router.get('/applications', asyncHandler(myApplications));

// Own certificates only.
router.get('/certificates', asyncHandler(async (req, res) => {
  const member = await Member.findOne({ user: req.user.id });
  if (!member) return res.json([]);
  req.query.memberId = String(member._id);
  return listCertificates(req, res);
}));
router.get('/certificates/:id/download', asyncHandler(downloadCertificate)); // ownership checked inside

router.post('/ai/ask', validate(aiAskSchema), asyncHandler(citizenAsk));

export default router;
