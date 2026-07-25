import mongoose from 'mongoose';

// A household. Members are linked back via Member.family; the code is the
// unique, human-readable family ID (like a ration-card number).
const familySchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true }, // e.g. FAM00042
    name: { type: String, required: true, trim: true }, // family / household name
    address: {
      line: { type: String, required: true },
      village: { type: String, required: true },
      district: String,
      pincode: { type: String, required: true },
    },
    headMember: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Family = mongoose.model('Family', familySchema);
