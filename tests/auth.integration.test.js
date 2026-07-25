import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

// Real HTTP + real (in-memory) DB. Covers the highest-risk path: auth + RBAC gate.
let mongod, app, request;

before(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri();
  process.env.ACCESS_SECRET = 'test-access';
  process.env.REFRESH_SECRET = 'test-refresh';
  await mongoose.connect(process.env.MONGO_URI);
  const supertest = (await import('supertest')).default;
  const { createApp } = await import('../src/app.js');
  request = supertest(createApp());
});

after(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

test('register -> login -> citizen is 403 on admin route', async () => {
  await request.post('/api/auth/register').send({ email: 'c@x.com', password: 'password1' }).expect(201);
  const login = await request.post('/api/auth/login').send({ email: 'c@x.com', password: 'password1' }).expect(200);
  const token = login.body.accessToken;
  assert.equal(login.body.user.role, 'citizen');

  // valid citizen token, wrong role -> blocked server-side
  const blocked = await request.get('/api/admin/users').set('Authorization', `Bearer ${token}`).expect(403);
  assert.equal(blocked.body.error.code, 'FORBIDDEN');

  // citizen CAN reach a citizen route
  await request.get('/api/citizen/me').set('Authorization', `Bearer ${token}`).expect(200);
});

test('no token -> 401', async () => {
  const r = await request.get('/api/admin/users').expect(401);
  assert.equal(r.body.error.code, 'NO_TOKEN');
});

test('bad credentials -> 401 generic message (no user enumeration)', async () => {
  const r = await request.post('/api/auth/login').send({ email: 'c@x.com', password: 'wrong' }).expect(401);
  assert.match(r.body.error.message, /Invalid email or password/);
});
