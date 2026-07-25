// Import this FIRST, before any module that reads process.env (e.g. env.js).
// Loads .env SYNCHRONOUSLY via require, so vars are set before later imports
// evaluate. In production dotenv may be absent — the platform injects env vars —
// so a missing package must not crash the server.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
try {
  require('dotenv').config();
} catch {
  /* dotenv not installed — env comes from the hosting platform */
}
