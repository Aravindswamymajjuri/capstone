import { ApiError } from './errorHandler.js';
import { verifyAccess } from '../utils/tokens.js';

// 1. Authenticate: verify signature + expiry, attach req.user from the SIGNED claims.
export function verifyToken(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new ApiError(401, 'NO_TOKEN', 'Authentication required'));
  try {
    const payload = verifyAccess(token); // throws on bad signature/expiry
    if (payload.isActive === false) return next(new ApiError(403, 'DEACTIVATED', 'Account is deactivated'));
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(new ApiError(401, 'BAD_TOKEN', 'Invalid or expired token'));
  }
}

// 2. Authorize by role. Role comes from the verified token, NOT the URL or body,
//    so a valid citizen token can never satisfy requireRole(['admin']).
export const requireRole = (roles) => (req, _res, next) => {
  if (!req.user) return next(new ApiError(401, 'NO_TOKEN', 'Authentication required'));
  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'FORBIDDEN', 'Insufficient permissions'));
  }
  next();
};
