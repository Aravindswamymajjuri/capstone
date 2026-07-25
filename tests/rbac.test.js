import { test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

// Isolated unit test of the RBAC gate — no DB, no HTTP server needed.
process.env.MONGO_URI ||= 'mongodb://127.0.0.1:27017/test';
process.env.ACCESS_SECRET ||= 'test-access';
process.env.REFRESH_SECRET ||= 'test-refresh';

const { verifyToken, requireRole } = await import('../src/middleware/auth.js');

function run(middlewares, req) {
  let error = null;
  let idx = 0;
  const res = {};
  const next = (err) => {
    if (err) { error = err; return; }
    idx += 1;
    if (idx < middlewares.length) middlewares[idx](req, res, next);
  };
  middlewares[0](req, res, next);
  return error;
}

const tokenFor = (role) =>
  'Bearer ' + jwt.sign({ sub: 'u1', role, isActive: true }, process.env.ACCESS_SECRET);

test('citizen token is rejected by an admin-only gate (403)', () => {
  const req = { headers: { authorization: tokenFor('citizen') } };
  const err = run([verifyToken, requireRole(['admin'])], req);
  assert.equal(err.status, 403);
  assert.equal(err.code, 'FORBIDDEN');
});

test('admin token passes the admin gate', () => {
  const req = { headers: { authorization: tokenFor('admin') } };
  const err = run([verifyToken, requireRole(['admin'])], req);
  assert.equal(err, null);
  assert.equal(req.user.role, 'admin');
});

test('missing token is rejected (401)', () => {
  const err = run([verifyToken, requireRole(['admin'])], { headers: {} });
  assert.equal(err.status, 401);
});

test('tampered role claim fails signature verification (401)', () => {
  // forge a token signed with the WRONG secret, claiming admin
  const forged = 'Bearer ' + jwt.sign({ sub: 'u1', role: 'admin', isActive: true }, 'wrong-secret');
  const err = run([verifyToken, requireRole(['admin'])], { headers: { authorization: forged } });
  assert.equal(err.status, 401);
  assert.equal(err.code, 'BAD_TOKEN');
});
