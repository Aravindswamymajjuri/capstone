import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

// End-to-end happy path: seed roles -> staff registers member -> admin creates scheme
// -> citizen applies -> staff reviews/forwards -> admin approves -> staff issues cert.
let mongod, request, User, Member;

async function token(email, password) {
  const r = await request.post('/api/auth/login').send({ email, password }).expect(200);
  return r.body.accessToken;
}
const auth = (t) => ({ Authorization: `Bearer ${t}` });

before(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri();
  process.env.ACCESS_SECRET = 'test-access';
  process.env.REFRESH_SECRET = 'test-refresh';
  await mongoose.connect(process.env.MONGO_URI);
  const supertest = (await import('supertest')).default;
  const { createApp } = await import('../src/app.js');
  ({ User } = await import('../src/models/User.js'));
  ({ Member } = await import('../src/models/Member.js'));
  request = supertest(createApp());

  for (const [email, role] of [['admin@x.com', 'admin'], ['staff@x.com', 'staff']]) {
    const u = new User({ email, role });
    await u.setPassword('password1');
    await u.save();
  }
});

after(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

test('family grouping: unique code, members link, head auto-set', async () => {
  const staffT = await token('staff@x.com', 'password1');
  const addr = { line: '1 St', village: 'Rampur', pincode: '521001' };

  const f1 = await request.post('/api/staff/families').set(auth(staffT)).send({ name: 'Kumar', address: addr }).expect(201);
  const f2 = await request.post('/api/staff/families').set(auth(staffT)).send({ name: 'Reddy', address: addr }).expect(201);
  assert.match(f1.body.code, /^FAM\d{5}$/);
  assert.notEqual(f1.body.code, f2.body.code); // sequential, unique

  // head + a child into family 1
  await request.post('/api/staff/members').set(auth(staffT))
    .send({ name: 'Head One', dob: '1980-01-01', gender: 'male', address: addr, family: f1.body._id, relation: 'head' }).expect(201);
  await request.post('/api/staff/members').set(auth(staffT))
    .send({ name: 'Child One', dob: '2010-01-01', gender: 'female', address: addr, family: f1.body._id, relation: 'daughter' }).expect(201);

  const detail = await request.get(`/api/staff/families/${f1.body._id}`).set(auth(staffT)).expect(200);
  assert.equal(detail.body.members.length, 2);
  assert.ok(detail.body.headMember); // first 'head' became head of record
});

test('full application lifecycle', async () => {
  const adminT = await token('admin@x.com', 'password1');
  const staffT = await token('staff@x.com', 'password1');

  // citizen self-registers and gets a linked member profile
  await request.post('/api/auth/register').send({ email: 'ravi@x.com', password: 'password1' }).expect(201);
  const citizenT = await token('ravi@x.com', 'password1');
  const citizen = await User.findOne({ email: 'ravi@x.com' });

  // staff registers the member, linked to the citizen login
  const member = await request.post('/api/staff/members').set(auth(staffT)).send({
    name: 'Ravi', dob: '1990-01-01', gender: 'male',
    address: { line: '1 St', village: 'Rampur', pincode: '521001' }, income: 50000,
    userId: String(citizen._id),
  }).expect(201);

  // duplicate is rejected
  await request.post('/api/staff/members').set(auth(staffT)).send({
    name: 'Ravi', dob: '1990-01-01', gender: 'male',
    address: { line: '1 St', village: 'Rampur', pincode: '521001' },
  }).expect(409);

  // admin creates an eligible scheme that requires a document
  const scheme = await request.post('/api/admin/schemes').set(auth(adminT)).send({
    name: 'Housing', description: 'help', requiredDocuments: ['income_proof'],
    eligibility: [{ field: 'income', op: 'lte', value: 100000 }],
  }).expect(201);

  // citizen sees eligibility true
  const schemes = await request.get('/api/citizen/schemes').set(auth(citizenT)).expect(200);
  assert.equal(schemes.body[0].eligible, true);

  // applying WITHOUT the required document is rejected
  const missing = await request.post('/api/citizen/applications').set(auth(citizenT))
    .field('schemeId', scheme.body._id).expect(400);
  assert.equal(missing.body.error.code, 'MISSING_DOCUMENTS');

  // applying WITH the document (field name = doc type) succeeds
  const app = await request.post('/api/citizen/applications').set(auth(citizenT))
    .field('schemeId', scheme.body._id)
    .attach('income_proof', Buffer.from('%PDF-1.4 test'), { filename: 'proof.pdf', contentType: 'application/pdf' })
    .expect(201);
  assert.equal(app.body.documents.length, 1);
  assert.equal(app.body.documents[0].type, 'income_proof');
  assert.equal(app.body.documents[0].data, undefined); // buffer never leaked in JSON

  // the document round-trips: exact bytes served back from the DB (no filesystem)
  const doc = await request.get(`/api/staff/applications/${app.body._id}/documents/0`).set(auth(staffT)).expect(200);
  assert.equal(Buffer.from(doc.body).toString(), '%PDF-1.4 test');
  assert.match(doc.headers['content-type'], /application\/pdf/);

  // staff CANNOT approve — no such route; staff advances review -> forwarded
  await request.patch(`/api/staff/applications/${app.body._id}/review`).set(auth(staffT)).send({ status: 'under_review' }).expect(200);
  await request.patch(`/api/staff/applications/${app.body._id}/review`).set(auth(staffT)).send({ status: 'forwarded' }).expect(200);

  // admin approves
  const decided = await request.patch(`/api/admin/applications/${app.body._id}/decision`).set(auth(adminT)).send({ status: 'approved', remarks: 'ok' }).expect(200);
  assert.equal(decided.body.status, 'approved');
  assert.ok(decided.body.history.length >= 4); // submitted, under_review, forwarded, approved

  // staff issues a certificate; citizen can list it and download the PDF from the DB
  const cert = await request.post('/api/staff/certificates').set(auth(staffT)).send({ memberId: member.body._id, type: 'income' }).expect(201);
  assert.equal(cert.body.pdfData, undefined); // PDF bytes not leaked in JSON
  const certs = await request.get('/api/citizen/certificates').set(auth(citizenT)).expect(200);
  assert.equal(certs.body.length, 1);

  const pdf = await request.get(`/api/citizen/certificates/${cert.body._id}/download`).set(auth(citizenT)).expect(200);
  assert.match(pdf.headers['content-type'], /application\/pdf/);
  assert.equal(Buffer.from(pdf.body).slice(0, 4).toString(), '%PDF'); // real PDF served from DB
});
