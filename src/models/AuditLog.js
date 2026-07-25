import mongoose from 'mongoose';

const auditSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actorRole: String,
    action: { type: String, required: true }, // e.g. 'application.approved'
    targetType: String, // 'Application' | 'Member' | 'User' | ...
    targetId: mongoose.Schema.Types.ObjectId,
    meta: mongoose.Schema.Types.Mixed,
    at: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

auditSchema.index({ at: -1 });

export const AuditLog = mongoose.model('AuditLog', auditSchema);
