import { User } from '../models/User.js';
import { ApiError } from '../middleware/errorHandler.js';
import { signAccess, signRefresh, verifyRefresh, hashToken, compareToken } from '../utils/tokens.js';

async function issueTokens(user) {
  const accessToken = signAccess(user);
  const refreshToken = signRefresh(user);
  user.refreshTokenHash = await hashToken(refreshToken); // stored hashed -> revocable
  await user.save();
  return { accessToken, refreshToken, user: user.toSafeJSON() };
}

// Public self-signup is CITIZEN only. Staff/admin are created by an admin (Phase 3).
export async function register(req, res) {
  const { email, password } = req.body;
  if (await User.exists({ email })) throw new ApiError(409, 'DUPLICATE', 'Email already registered');
  const user = new User({ email, role: 'citizen' });
  await user.setPassword(password);
  await user.save();
  res.status(201).json(await issueTokens(user));
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  // same generic message whether email or password is wrong -> no user enumeration
  if (!user || !(await user.verifyPassword(password))) {
    throw new ApiError(401, 'BAD_CREDENTIALS', 'Invalid email or password');
  }
  if (!user.isActive) throw new ApiError(403, 'DEACTIVATED', 'Account is deactivated');
  res.json(await issueTokens(user));
}

export async function refresh(req, res) {
  const { refreshToken } = req.body;
  let payload;
  try {
    payload = verifyRefresh(refreshToken);
  } catch {
    throw new ApiError(401, 'BAD_TOKEN', 'Invalid or expired refresh token');
  }
  const user = await User.findById(payload.sub);
  if (!user || !user.refreshTokenHash || !user.isActive) {
    throw new ApiError(401, 'BAD_TOKEN', 'Refresh token revoked');
  }
  if (!(await compareToken(refreshToken, user.refreshTokenHash))) {
    throw new ApiError(401, 'BAD_TOKEN', 'Refresh token revoked');
  }
  res.json(await issueTokens(user)); // rotates the refresh token
}

export async function logout(req, res) {
  await User.findByIdAndUpdate(req.user.id, { refreshTokenHash: null });
  res.json({ ok: true });
}
