import mongoose from 'mongoose';

// Structured eligibility rule so the checker AND the AI assistant read one source of truth.
// e.g. { field: 'income', op: 'lte', value: 100000 }
const ruleSchema = new mongoose.Schema(
  {
    field: { type: String, required: true }, // member field: income | age | gender | caste
    op: { type: String, enum: ['lte', 'gte', 'eq', 'in'], required: true },
    value: mongoose.Schema.Types.Mixed,
    label: String, // human-readable, shown to citizens
  },
  { _id: false }
);

const schemeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    requiredDocuments: [String], // e.g. ['aadhar', 'income_proof']
    eligibility: [ruleSchema],
    benefit: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Scheme = mongoose.model('Scheme', schemeSchema);
