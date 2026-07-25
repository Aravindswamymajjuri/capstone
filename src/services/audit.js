import { AuditLog } from '../models/AuditLog.js';

// Single choke point for audit writes — never scatter AuditLog.create across controllers.
export function audit(req, action, { targetType, targetId, meta } = {}) {
  return AuditLog.create({
    actor: req.user?.id,
    actorRole: req.user?.role,
    action,
    targetType,
    targetId,
    meta,
  });
}
