import mongoose from 'mongoose';

export const APP_STATUS = ['submitted', 'under_review', 'forwarded', 'approved', 'rejected'];

// Timestamped, append-only history entry — the timeline the citizen sees.
const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: APP_STATUS, required: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    remarks: String,
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

// Documents the citizen submits with the application — bytes stored in the DB.
const docSchema = new mongoose.Schema(
  {
    type: { type: String, required: true }, // matches Scheme.requiredDocuments entries
    data: { type: Buffer, required: true, select: false }, // select:false keeps blobs out of list queries
    originalName: String,
    mimeType: String,
    size: Number,
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
    scheme: { type: mongoose.Schema.Types.ObjectId, ref: 'Scheme', required: true },
    // denormalized current status for fast queries; source of truth is history[last]
    status: { type: String, enum: APP_STATUS, default: 'submitted' },
    documents: [docSchema],
    history: [historySchema],
  },
  { timestamps: true }
);

// Push a history entry and keep the denormalized status in sync.
applicationSchema.methods.transition = function (status, by, remarks) {
  this.status = status;
  this.history.push({ status, by, remarks, at: new Date() });
};

export const Application = mongoose.model('Application', applicationSchema);
