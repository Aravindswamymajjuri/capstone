// Vercel serverless entry. Vercel exposes files in /api as functions and does
// NOT run app.listen(); it calls this default export per request.
// The Express app is created once and the DB connection is cached across warm
// invocations so we don't reconnect on every request.
import '../src/config/loadEnv.js';
import { createApp } from '../src/app.js';
import { connectDb } from '../src/config/db.js';

const app = createApp();
let dbReady;

export default async function handler(req, res) {
  dbReady ||= connectDb(); // cache the promise -> one connect per warm instance
  await dbReady;
  return app(req, res);
}
