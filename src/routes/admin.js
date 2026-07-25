import { Router } from 'express';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  schemeSchema, schemeUpdateSchema, decisionSchema, userCreateSchema, userUpdateSchema, aiAskSchema, aiQuerySchema,
} from '../validators/index.js';
import { createUser, listUsers, updateUser, dashboardStats, monthlyReport, auditLog } from '../controllers/adminController.js';
import { createScheme, updateScheme, deactivateScheme, listSchemes } from '../controllers/schemeController.js';
import { listApplications, decideApplication } from '../controllers/applicationController.js';
import { listCertificates, reissueCertificate } from '../controllers/certificateController.js';
import { adminAssist, adminQuery } from '../controllers/aiController.js';

const router = Router();
router.use(verifyToken, requireRole(['admin'])); // admin-only, enforced server-side

// user management
router.get('/users', asyncHandler(listUsers));
router.post('/users', validate(userCreateSchema), asyncHandler(createUser));
router.patch('/users/:id', validate(userUpdateSchema), asyncHandler(updateUser));

// scheme management
router.get('/schemes', asyncHandler(listSchemes));
router.post('/schemes', validate(schemeSchema), asyncHandler(createScheme));
router.patch('/schemes/:id', validate(schemeUpdateSchema), asyncHandler(updateScheme));
router.delete('/schemes/:id', asyncHandler(deactivateScheme));

// application approvals
router.get('/applications', asyncHandler(listApplications));
router.patch('/applications/:id/decision', validate(decisionSchema), asyncHandler(decideApplication));

// certificate oversight
router.get('/certificates', asyncHandler(listCertificates));
router.post('/certificates/:id/reissue', asyncHandler(reissueCertificate));

// reports + audit
router.get('/reports/stats', asyncHandler(dashboardStats));
router.get('/reports/monthly', asyncHandler(monthlyReport));
router.get('/audit', asyncHandler(auditLog));

// AI assistant (admin)
router.post('/ai/assist', validate(aiAskSchema), asyncHandler(adminAssist));
router.post('/ai/query', validate(aiQuerySchema), asyncHandler(adminQuery));

export default router;
