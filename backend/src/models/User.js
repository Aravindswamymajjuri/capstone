import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const ROLES = ['admin', 'staff', 'citizen'];

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ROLES, default: 'citizen' },
    isActive: { type: Boolean, default: true },
    refreshTokenHash: { type: String, default: null }, // revocable refresh
  },
  { timestamps: true }
);

userSchema.methods.setPassword = async function (plain) {
  this.passwordHash = await bcrypt.hash(plain, 10);
};
userSchema.methods.verifyPassword = function (plain) {
  if (!this.passwordHash) return Promise.resolve(false);
  return bcrypt.compare(plain, this.passwordHash);
};

// never leak the hashes
userSchema.methods.toSafeJSON = function () {
  return { id: this._id, email: this.email, role: this.role, isActive: this.isActive };
};

export const User = mongoose.model('User', userSchema);
