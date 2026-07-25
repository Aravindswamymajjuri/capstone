import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { ApiError } from './errorHandler.js';

const UPLOAD_DIR = process.env.VERCEL ? '/tmp/documents' : path.resolve('uploads/documents');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED = new Set(['application/pdf', 'image/jpeg', 'image/png']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) =>
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${path.extname(file.originalname)}`),
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) return cb(new ApiError(400, 'BAD_FILE', 'Only PDF/JPG/PNG allowed'));
    cb(null, true);
  },
});
