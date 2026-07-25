import multer from 'multer';
import { ApiError } from './errorHandler.js';

const ALLOWED = new Set(['application/pdf', 'image/jpeg', 'image/png']);

// Files are kept in memory so the controller can persist the bytes to MongoDB.
// ponytail: in-DB blobs are fine at the 5MB cap; switch to GridFS/S3 if files grow.
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) return cb(new ApiError(400, 'BAD_FILE', 'Only PDF/JPG/PNG allowed'));
    cb(null, true);
  },
});
