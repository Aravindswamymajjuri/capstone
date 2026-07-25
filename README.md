<<<<<<< HEAD
# Smart Community Management Platform — Panchayat Digitization

Production-grade role-based web app for **RURAL-IT-Hub** to digitize a Village Panchayat's daily administration. Three roles — **Administrator, Staff, Citizen** — every API route and UI view gated **server-side** by JWT + RBAC middleware.

## Architecture

```
┌────────────────────┐     HTTPS/JSON      ┌──────────────────────┐        ┌───────────┐
│  React (Vite)      │  ───────────────▶   │  Express API         │  ────▶ │  MongoDB  │
│  Tailwind + Router │  ◀───────────────   │  (Node.js, ESM)      │        │ (Mongoose)│
│  AuthContext       │   Bearer access     │                      │        └───────────┘
│  ProtectedRoute    │   + refresh token   │  verifyToken         │
└────────────────────┘                     │   → requireRole      │        ┌───────────┐
                                           │   → controller       │  ────▶ │  Groq API │
        localStorage: access/refresh       │  services: pdf,      │        │(server key)│
                                           │   eligibility, ai,   │        └───────────┘
                                           │   audit              │
                                           └──────────────────────┘
                                                    │
                                             uploads/ (files on disk,
                                             DB stores the PATH not the blob)
```

**Request pipeline (every protected route):**
`verifyToken` (validates signed JWT → `req.user`) → `requireRole([...])` (checks the signed `role` claim) → `validate(zodSchema)` → controller → `errorHandler` (uniform JSON errors).

## Role → Feature matrix

| Feature | Admin | Staff | Citizen |
|---|---|---|---|
| Manage staff/admin users, reset passwords | ✅ | | |
| View/search all members | ✅ | ✅ | |
| Register/update members (dup-check + change history) | | ✅ | |
| Upload documents | | ✅ | |
| Generate certificates (PDF) | | ✅ | |
| Reissue any certificate | ✅ | | |
| Scheme CRUD + eligibility rules | ✅ | | |
| Review applications (submitted→review→forward) | | ✅ | |
| **Approve/reject** applications | ✅ | | |
| Reports dashboard + CSV export | ✅ | | |
| Audit log | ✅ | | |
| Apply for schemes (eligibility-checked) | | | ✅ |
| Own profile / own certs / own applications | | | ✅ |
| AI assistant | ✅ (draft/summarize/NL-query) | | ✅ (eligibility/docs) |

## JWT + RBAC — how the gate works

- On login the server issues a **signed** access token containing `{ sub, role, isActive }`. The role is a signed claim — a citizen cannot change `role:"citizen"` to `"admin"` without invalidating the HMAC signature (see `tests/rbac.test.js`, tampered-token case → 401).
- `requireRole(['admin'])` reads the role from the **verified** token, never from the URL or body. A genuine citizen token → **403** on admin routes.
- Citizen data access adds an **ownership filter**: queries are scoped by `member.user === req.user.id`, so one citizen can never read another's records even with a valid citizen token.
- `ProtectedRoute` on the frontend only hides UI — the 403 from middleware is the real security boundary.

## Data models

`User` (role enum, bcrypt hash, revocable refresh) · `Member` (address, income, `documents[]` paths, append-only `changeHistory[]`) · `Scheme` (structured `eligibility[]` rules) · `Application` (status enum + timestamped `history[]` timeline) · `Certificate` (data snapshot + `pdfPath`, `reissuedFrom`) · `AuditLog` (actor/action/target).

## API reference

### `/api/auth` (public)
| Method | Path | Purpose |
|---|---|---|
| POST | `/register` | citizen self-signup (rate-limited) |
| POST | `/login` | returns access + refresh |
| POST | `/refresh` | rotate tokens |
| POST | `/logout` | revoke refresh (auth required) |

### `/api/admin` — role: **admin**
| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/users` `/users` | list / create staff+admin |
| PATCH | `/users/:id` | deactivate / reset password |
| GET/POST | `/schemes` | list / create scheme |
| PATCH/DELETE | `/schemes/:id` | edit / deactivate |
| GET | `/applications?status=forwarded` | approval queue |
| PATCH | `/applications/:id/decision` | approve / reject + remarks |
| GET | `/certificates` · POST `/certificates/:id/reissue` | oversight |
| GET | `/reports/stats` · `/reports/monthly?format=csv` | dashboard + export |
| GET | `/audit` | full audit log |
| POST | `/ai/assist` · `/ai/query` | draft/summarize · NL→safe read-only aggregation |

### `/api/staff` — role: **staff** (admin allowed)
| Method | Path | Purpose |
|---|---|---|
| GET/POST | `/members` | search / register (dup-check by name+DOB+pincode) |
| PATCH | `/members/:id` | update (records change history) |
| POST | `/members/:id/documents` | upload (PDF/JPG/PNG ≤5MB) |
| POST/GET | `/certificates` | generate PDF / list |
| GET | `/applications` · PATCH `/applications/:id/review` | queue / advance status |

### `/api/citizen` — role: **citizen** (+ ownership check)
| Method | Path | Purpose |
|---|---|---|
| GET | `/me` | own profile |
| GET | `/schemes` | active schemes annotated with your eligibility |
| POST/GET | `/applications` | apply (server-side eligibility) / own apps + timeline |
| GET | `/certificates` · `/certificates/:id/download` | own certs / PDF |
| POST | `/ai/ask` | grounded assistant (your profile + scheme rules) |

## Local setup

**Prereqs:** Node 18+, a MongoDB instance (local or Atlas).

```bash
# Backend
cd backend
cp .env.example .env          # fill MONGO_URI + secrets (GROQ_API_KEY optional)
npm install
npm run seed                  # creates demo users + a member + a scheme
npm run dev                   # http://localhost:5000

# Frontend (new terminal)
cd frontend
cp .env.example .env          # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                   # http://localhost:5173
```

## Demo credentials (after `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@panchayat.gov` | `admin1234` |
| Staff | `staff@panchayat.gov` | `staff1234` |
| Citizen | `citizen@panchayat.gov` | `citizen1234` |

## Tests

```bash
cd backend && npm test
```
Covers the highest-risk surface: RBAC middleware (unit) + auth/RBAC over real HTTP with an in-memory MongoDB (integration) — wrong-role → 403, tampered token → 401, no user enumeration on bad credentials.

## Deploy — backend on Render, frontend on Vercel

**Order matters:** deploy the backend first so you have its URL for the frontend, then set the backend's `CLIENT_ORIGIN` to the frontend URL once Vercel gives you one.

### 1. Backend → Render
- New → **Blueprint**, point it at this repo (`render.yaml`), or create a Web Service with **Root Directory** `backend`, build `npm install`, start `npm start`.
- Set these env vars in the Render dashboard:
  - `MONGO_URI` — Atlas URI **with a db name**, e.g. `...mongodb.net/panchayat?...`
  - `GROQ_API_KEY` — optional (AI simulates without it)
  - `CLIENT_ORIGIN` — set after step 2 to your Vercel URL (comma-separate multiple, e.g. `https://gramseva.vercel.app,https://gramseva-git-main-you.vercel.app`)
  - `ACCESS_SECRET` / `REFRESH_SECRET` are auto-generated.
- Note the service URL, e.g. `https://panchayat-api.onrender.com`.
- Seed demo data once (Render **Shell**): `npm run seed`.

### 2. Frontend → Vercel
- New Project → import this repo → set **Root Directory** to `frontend` (Vercel reads `frontend/vercel.json`; framework auto-detects Vite).
- Add one env var:
  - `VITE_API_URL` = the Render URL **+ `/api`**, e.g. `https://panchayat-api.onrender.com/api`
- Deploy. Copy the resulting URL and paste it into the backend's `CLIENT_ORIGIN` on Render, then redeploy the backend.

`VITE_API_URL` is baked in at build time, so **re-deploy the frontend** if the API URL ever changes. If login fails with a CORS error in the browser console, the frontend origin isn't in the backend's `CLIENT_ORIGIN` list.

> Note: uploaded files (`uploads/`) sit on Render's ephemeral disk and reset on redeploy. Fine for a demo; use S3/object storage for production persistence.

## AI notes

The Groq API key is **server-side only**. The citizen assistant is **grounded** — the citizen's real profile and scheme rules are passed into the prompt, and the system prompt forbids answering outside that context. Admin NL→query generates a MongoDB aggregation that is **validated** (read-only stages, allow-listed collections, capped) before execution — writes/deletes are never run. With no `GROQ_API_KEY` set, the AI falls back to a simulated response so the app still demos.

## Deliberate simplifications

- Refresh tokens in `localStorage` (not httpOnly cookie) — simpler for the demo; harden for real deployment.
- OTP/email verification not implemented (email+password only).
- Files on local disk — on Render's ephemeral disk this resets on redeploy; use S3/object storage for production.
=======
# capstone
>>>>>>> ae7cc79d56bbb8881afcdb5602fba8d2006f7000
