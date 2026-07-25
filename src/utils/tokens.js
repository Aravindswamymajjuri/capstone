import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';

// role is a SIGNED claim — a citizen cannot flip it to 'admin' without breaking the signature.
export function signAccess(user) {
  return jwt.sign(
    { sub: String(user._id), role: user.role, isActive: user.isActive },
    env.accessSecret,
    { expiresIn: env.accessTtl }
  );
}

export function signRefresh(user) {
  return jwt.sign({ sub: String(user._id) }, env.refreshSecret, { expiresIn: env.refreshTtl });
}

export const verifyAccess = (t) => jwt.verify(t, env.accessSecret);
export const verifyRefresh = (t) => jwt.verify(t, env.refreshSecret);

export const hashToken = (t) => bcrypt.hash(t, 10);
export const compareToken = (t, hash) => bcrypt.compare(t, hash);
