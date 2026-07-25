import { Router } from 'express';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { upload } from '../middleware/upload.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { memberCreateSchema, memberUpdateSchema, certificateSchema, reviewSchema, familyCreateSchema } from '../validators/index.js';
import { createMember, updateMember, listMembers, getMember, uploadDocument, serveMemberDocument } from '../controllers/memberController.js';
import { createFamily, listFamilies, getFamily } from '../controllers/familyController.js';
import { generateCertificate, listCertificates } from '../controllers/certificateController.js';
import { listApplications, reviewApplication, serveApplicationDocument } from '../controllers/applicationController.js';

const router = Router();
// Every staff route is gated: admin is allowed too (admin ⊇ staff capabilities).
router.use(verifyToken, requireRole(['staff', 'admin']));

router.get('/families', asyncHandler(listFamilies));
router.get('/families/:id', asyncHandler(getFamily));
router.post('/families', validate(familyCreateSchema), asyncHandler(createFamily));

router.get('/members', asyncHandler(listMembers));
router.get('/members/:id', asyncHandler(getMember));
router.post('/members', validate(memberCreateSchema), asyncHandler(createMember));
router.patch('/members/:id', validate(memberUpdateSchema), asyncHandler(updateMember));
router.post('/members/:id/documents', upload.single('file'), asyncHandler(uploadDocument));
router.get('/members/:id/documents/:docId', asyncHandler(serveMemberDocument));

router.post('/certificates', validate(certificateSchema), asyncHandler(generateCertificate));
router.get('/certificates', asyncHandler(listCertificates));

router.get('/applications', asyncHandler(listApplications));
router.get('/applications/:id/documents/:idx', asyncHandler(serveApplicationDocument));
router.patch('/applications/:id/review', validate(reviewSchema), asyncHandler(reviewApplication));

export default router;
