# LifeLink — Blood Donation Network

Connecting blood donors with people in need across Bangladesh: donor registration, urgent donation requests, role-based dashboards (donor / volunteer / admin), donor search, verified funding, and an AI blood-donation assistant.

- **Live URL:** _Not deployed yet — deploy `client/` and `server/` as two Vercel projects (see Deployment)._
- **Assignment:** Assignment-10_CAT_0002

## Key features

- Better Auth email/password auth (MongoDB adapter, JWT plugin) with JWT-verified Express APIs (`jose` + JWKS, live role/status checks)
- Donation requests: create/edit/delete, atomic donor claim (`pending → inprogress`), status workflow, public pending list, filters + pagination
- Admin: stats + 30-day chart, all-users management (block/unblock, make volunteer/admin); Volunteer: view/filter all + status-only updates (`pending → inprogress → done`)
- Donor search by blood group/district/upazila (real data from [nuhil/bangladesh-geocode](https://github.com/nuhil/bangladesh-geocode), bundled in `client/lib/bd-data.json`); blocked users excluded
- Avatars via server-side ImgBB upload (`POST /api/upload-avatar`, key never in browser)
- Funding with Stripe Test Mode Checkout + verified webhook + idempotent redirect verification
- Gemini AI chatbot (donation education, medical disclaimer, rate-limited)
- Contact form persisted to MongoDB; responsive sidebar dashboard; Manrope/Inter design system

## Tech stack & packages

**Client** (`client/`): Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui (Base UI button), lucide-react, next-themes, better-auth, @better-auth/mongo-adapter, mongodb.
**Server** (`server/`): Express 5, TypeScript, MongoDB Native Driver, Zod, CORS, dotenv, jose, stripe, tsx (dev).

## Setup

```bash
# 1) environment — copy examples and fill real values (never commit .env)
cp client/.env.example client/.env.local
cp server/.env.example server/.env

# 2) install
npm --prefix client install
npm --prefix server install

# 3) run (two terminals)
npm --prefix server run dev    # http://localhost:5000  (GET /api/health)
npm --prefix client run dev    # http://localhost:3000
```

### Environment variables

| File | Variables |
|---|---|
| `client/.env.local` | `MONGODB_URI`, `MONGODB_DB_NAME=lifelink`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=http://localhost:3000`, `IMGBB_API_KEY` (server-only), `NEXT_PUBLIC_API_BASE_URL=http://localhost:5000` (`NEXT_PUBLIC_API_URL` is an unused legacy fallback) |
| `server/.env` | `MONGODB_URI`, `MONGODB_DB_NAME=lifelink`, `BETTER_AUTH_JWKS_URL=http://localhost:3000/api/auth/jwks`, `JWT_ISSUER=http://localhost:3000`, `JWT_AUDIENCE=lifelink-api`, `IMGBB_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`, `CLIENT_URL=http://localhost:3000`, `SERVER_URL`, `PORT=5000` |

Notes: the same MongoDB Atlas database is shared by both apps. In production set `BETTER_AUTH_URL`/`JWT_ISSUER` to the deployed client URL, `BETTER_AUTH_JWKS_URL` to `<client-url>/api/auth/jwks`, and `CLIENT_URL` to the exact client origin (CORS). Generate a fresh `BETTER_AUTH_SECRET` if the old one may have leaked; restarting with a new secret invalidates existing sessions/JWT keys.

### External services

- **MongoDB Atlas:** create a database user, allow your IP/Vercel egress, use the Atlas SRV URI in both env files.
- **ImgBB:** put the key in `IMGBB_API_KEY` (client env is used only by the Next.js upload route; server env mirrors it). Never prefix it `NEXT_PUBLIC_`.
- **Stripe (Test Mode):** `STRIPE_SECRET_KEY` (server only — redirect Checkout needs no publishable key). Webhook: run `stripe listen --forward-to http://localhost:5000/api/webhooks/stripe`, copy the printed `whsec_…` into `server/.env` as `STRIPE_WEBHOOK_SECRET`. Test card `4242 4242 4242 4242`. Funding records are written only on verified payment (webhook or `/api/funding/verify`), idempotently by checkout-session id.
- **Gemini:** `GEMINI_API_KEY` (server only) and `GEMINI_MODEL` (default `gemini-3.5-flash-lite`, a current Flash model; change per your AI Studio model list).

### Admin account

Register normally, then promote yourself by editing the user's `role` field to `"admin"` directly in MongoDB (collection `user`) — or ask an existing admin via Dashboard → All Users.

## Scripts

```bash
npm --prefix client run dev|build|start|lint|typecheck
npm --prefix server run dev|build|start|test   # test = node:test unit tests (validation, transitions, Stripe signature)
```

## Deployment (Vercel, two projects)

Deploy as **two separate Vercel projects** from this one repo. Deploy from a branch/ref containing the code you intend to ship (push first — a deploy from `origin/main` will not include unpushed local commits).

1. **Server project** — Root Directory `server/` (uses `vercel.json` rewrites + `api/index.ts`). Set production env: `MONGODB_URI`, `BETTER_AUTH_JWKS_URL=https://<client-domain>/api/auth/jwks`, `JWT_ISSUER=https://<client-domain>` (exact match, no trailing slash), `JWT_AUDIENCE=lifelink-api`, `CLIENT_URL=https://<client-domain>` (exact origin — CORS + Stripe return URLs), `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GEMINI_API_KEY`, `NODE_ENV=production`. `vercel.json` sets `maxDuration: 60` for `api/index.ts` (covers the chatbot's 30s upstream timeout plus DB/auth overhead; valid on all plans).
2. **Client project** — Root Directory `client/`, framework Next.js (no `vercel.json` needed). Set production env: `MONGODB_URI`, `BETTER_AUTH_SECRET` (fresh long random — set before first launch; rotating later invalidates sessions/JWKS keys), `BETTER_AUTH_URL=https://<client-domain>`, `IMGBB_API_KEY`, and **`NEXT_PUBLIC_API_BASE_URL=https://<server-domain>` — this must be set before the frontend build** (NEXT_PUBLIC_* values are inlined at build time; changing it requires a redeploy, and if unset the app falls back to `http://localhost:5000`).
3. **Stripe webhook** — add endpoint `https://<server-domain>/api/webhooks/stripe` (event `checkout.session.completed`) in the Stripe dashboard for the same account/mode as `STRIPE_SECRET_KEY`, and set its `whsec_…` signing secret as the server project's `STRIPE_WEBHOOK_SECRET` (then redeploy the server project). Test card `4242 4242 4242 4242`.
4. **MongoDB Atlas** — network access must allow Vercel egress for both projects (same database in both).
5. **Verify** — `GET https://<server-domain>/api/health` reports `db: "connected"`, `stripe: true`, `gemini: true`; on the client domain: register/login, hard-refresh a private route while logged in (must stay logged in), one test payment, and one chatbot exchange.

## Repository notes

- Single root git repo (`main`) tracks the whole monorepo — `client/`, `server/`, and `docs/` — with no nested repositories. Per-side commit counts (for the assignment's client/server minimums) can be verified with `git rev-list --count HEAD -- client` and `git rev-list --count HEAD -- server`.
- Requirement status: see `docs/IMPLEMENTATION_TRACKER.md` and `docs/AI_IMPLEMENTATION_PROGRESS.md`.
