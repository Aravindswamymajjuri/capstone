import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    type: { type: String, required: true }, // aadhar | residence_proof | income_proof | other
    data: { type: Buffer, required: true, select: false }, // file bytes stored in DB; select:false keeps blobs out of list queries
    originalName: String,
    mimeType: String,
    size: Number,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const changeSchema = new mongoose.Schema(
  {
    field: String,
    oldValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed,
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const memberSchema = new mongoose.Schema(
  {
    // nullable: staff can register a member who has no login account yet
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    // household grouping — nullable so existing members stay valid
    family: { type: mongoose.Schema.Types.ObjectId, ref: 'Family', default: null },
    relation: { type: String, enum: ['head', 'spouse', 'son', 'daughter', 'parent', 'other'], default: 'head' },
    name: { type: String, required: true, trim: true },
    dob: { type: Date, required: true },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    phone: String,
    address: {
      line: { type: String, required: true },
      village: { type: String, required: true },
      district: String,
      pincode: { type: String, required: true },
    },
    income: { type: Number, default: 0 }, // annual, used by scheme eligibility
    caste: String, // used by some eligibility rules
    aadharLast4: String, // store last 4 only — never the full number
    documents: [documentSchema],
    changeHistory: [changeSchema], // append-only, no silent overwrite
    registeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Duplicate detection: same person = same name + DOB + pincode.
memberSchema.index({ name: 1, dob: 1, 'address.pincode': 1 });

export const Member = mongoose.model('Member', memberSchema);
