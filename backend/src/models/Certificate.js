import mongoose from 'mongoose';

export const CERT_TYPES = ['income', 'residence', 'birth'];

const certificateSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
    type: { type: String, enum: CERT_TYPES, required: true },
    serial: { type: String, required: true, unique: true },
    // snapshot of member fields at issue time — certificate must not change if member later edits
    data: mongoose.Schema.Types.Mixed,
    pdfData: { type: Buffer, select: false }, // rendered PDF bytes in DB; select:false keeps it out of list queries
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reissuedFrom: { type: mongoose.Schema.Types.ObjectId, ref: 'Certificate', default: null },
    revoked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Certificate = mongoose.model('Certificate', certificateSchema);
