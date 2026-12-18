# LifeLink — Final Technical Architecture

**Project:** LifeLink Blood Donation Network
**Tagline:** Connecting blood donors. Saving lives.
**Assignment:** Assignment-10_CAT_0002
**Status:** Draft for Owner Approval

---

## 1. Project Overview

LifeLink is a full-stack blood donation platform connecting donors, volunteers, and administrators. It supports donor discovery, blood donation requests, request management, funding, and role-based dashboards.

The architecture prioritizes:

- Security and role-based access control.
- Reliable authentication and private route persistence.
- Maintainable frontend and backend separation.
- Shared MongoDB database across deployments.
- Responsive and accessible user experience.
- Assignment compliance and testable features.

## 2. Confirmed Technology Stack

| Layer                 | Technology                      |
| --------------------- | ------------------------------- |
| Frontend              | Next.js App Router              |
| Language              | TypeScript                      |
| UI                    | shadcn/ui                       |
| Styling               | Tailwind CSS                    |
| Backend               | Express.js                      |
| Backend language      | TypeScript                      |
| Database              | MongoDB Atlas                   |
| Database access       | MongoDB Native Node.js Driver   |
| Authentication        | Better Auth                     |
| Auth database adapter | Better Auth MongoDB Adapter     |
| API authentication    | Better Auth Official JWT Plugin |
| JWT verification      | jose                            |
| Runtime validation    | Zod                             |
| Avatar upload         | ImgBB (server-side upload proxy) |
| Payment               | Stripe Test Mode                |
| Deployment            | Two separate Vercel projects    |

## 3. Repository Structure

```text
lifelink-blood-donation/
├── client/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── types/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── api/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   ├── services/
│   │   ├── utils/
│   │   └── types/
│   ├── package.json
│   └── vercel.json
│
├── docs/
│   ├── ASSIGNMENT.md
│   ├── PROJECT_CONTEXT.md
│   ├── REQUIREMENTS.md
│   ├── IMPLEMENTATION_TRACKER.md
│   ├── DESIGN_SYSTEM.md
│   ├── DEVELOPMENT_LOG.md
│   ├── AUDIT_REPORT.md
│   └── ARCHITECTURE.md
│
├── .agents/
│   └── skills/
├── README.md
└── .gitignore
```

## 4. Deployment Architecture

Two independent Vercel projects:

**Frontend deployment**

- Deploys the `client/` directory.
- Hosts Next.js pages, dashboard, Better Auth endpoints, server-side ImgBB upload endpoint, and JWT issuance.
- Handles server-side session validation.

**Backend deployment**

- Deploys the `server/` directory.
- Hosts Express REST APIs.
- Handles domain business logic, authorization, database operations, and payment webhooks/verification.

Both deployments connect to the same MongoDB Atlas database and use the same `MONGODB_DB_NAME`.

Each deployment maintains its own module-scoped MongoClient instance and connection pool. They do not share a runtime connection instance.

Connection configuration will use conservative pool settings and Vercel-compatible lifecycle management. Exact pool limits will be verified against the Atlas tier and Vercel deployment behavior.

## 5. Authentication Architecture

Better Auth manages:

- Registration and login.
- Password authentication.
- Session creation and persistence.
- Logout.
- User identity.

The Better Auth JWT Plugin issues a separate standard JWT for Express API access.

**Important distinction:**

- Better Auth session cookie is used between the browser and Next.js.
- JWT Bearer token is used between the frontend and Express.
- The session cookie must never be treated as a JWT.

### Authentication flow

1. User registers or logs in through Better Auth.
2. Better Auth creates and persists the session.
3. Next.js validates the session during private route rendering.
4. Frontend obtains a JWT through the Better Auth JWT Plugin.
5. Frontend sends `Authorization: Bearer <JWT>` to Express.
6. Express verifies the JWT signature and claims (`iss`, `aud`, `exp`) using `jose` and the Better Auth JWKS endpoint (`BETTER_AUTH_JWKS_URL`, `JWT_ISSUER`, `JWT_AUDIENCE`).
7. Express retrieves the live user record from MongoDB.
8. Express checks current role and account status before allowing protected operations.

JWT issuer, audience, expiration, JWKS configuration, and client API usage must be verified against the installed Better Auth version before implementation.

Recommended JWT lifetime: 5–15 minutes.

## 6. MongoDB Architecture

### Shared database

Both deployments use the same Atlas database.

### Collections

Better Auth-managed:

- `user`
- `session`
- `account`
- `jwks`

Application-managed:

- `donationRequests`
- `fundings`
- `contactMessages`

Collection names will be verified against the actual adapter configuration.

### ID standard

Every MongoDB document uses its own `_id` as its primary identifier.

Better Auth entity IDs are strings by default. The MongoDB adapter maps its logical entity ID to the MongoDB document identifier according to its implementation.

The following references will use the same string user ID:

- `donationRequests.requesterId`
- `donationRequests.donor.id`
- `fundings.userId`

Do not blindly convert JWT `sub` into ObjectId.

After the first successful signup, inspect the actual stored user document in MongoDB Atlas. Express must query the persisted `_id` or configured ID field using its actual stored type.

Do not create unnecessary duplicate `id` and `_id` fields.

### Collection ownership

- Better Auth manages its authentication collections.
- Express reads and updates permitted user fields using targeted `$set` operations.
- Express owns donation request, funding, and contact message application records.
- Express must not overwrite Better Auth-managed authentication fields.

## 7. Role-Based Access Control

### Admin

- View dashboard statistics.
- Manage users.
- Block and unblock users.
- Promote donors to volunteers.
- Promote users to admins.
- View and manage all donation requests.
- Access funding information.

### Donor

- View and update own profile.
- Search donors.
- Create donation requests.
- View and manage own donation requests.
- Respond to pending donation requests.
- Access funding features.

### Volunteer

- View dashboard statistics.
- View and filter all donation requests.
- Update donation request status only (`pending` -> `inprogress` -> `done`).
- Cannot create, edit, delete, cancel, or perform other request-management actions.
- Admin retains full request-management permissions.

### Blocked users

- Cannot create donation requests.
- Must be rejected by protected mutation APIs where account status disallows the action.
- Role and status must always be checked from the live database record.

The exact blocked-user read and mutation rules will follow the assignment and be documented before implementation.

## 8. API Architecture

Express will use modular routing.

Proposed modules:

- Authentication and authorization middleware.
- Users.
- Donors.
- Donation requests.
- Funding.
- Dashboard statistics.
- Payment webhooks.

Each module will separate:

- Routes.
- Controllers.
- Services.
- Database operations.
- Validation schemas.
- Types.

All private endpoints require JWT verification and server-side authorization.

## 9. Payment Architecture

**Selected provider: Stripe Test Mode**

No real-money payment processing is required for the assignment.

Payment flow:

1. User selects a funding amount.
2. Express creates a Stripe Checkout Session in test mode.
3. User completes the test checkout and is redirected back to the Funding page.
4. Stripe sends a webhook to Express.
5. Express verifies the webhook signature.
6. Express verifies the payment event and amount, and records/updates the funding record in MongoDB.
7. **Idempotent Redirect Verification Fallback:** During the funding redirect, if the webhook has not yet arrived, Express provides an authenticated verification endpoint that retrieves the Stripe Checkout Session by session ID, confirms `payment_status === "paid"`, and performs an idempotent upsert keyed by a unique transaction identifier (e.g., unique index on `transactionId`) so duplicate funding records can never be created.
8. Dashboard statistics include only completed payments.

### Provider-independent design

Funding business logic will be separated from the payment provider.

A gateway adapter interface will allow future integration with SSLCommerz, ShurjoPay, or another provider without rewriting the funding module.

Payment records will store provider, transaction ID (unique), amount, currency, and payment status.

Only verified successful payments count toward total funding.

## 10. External Services

### ImgBB

Used for profile avatar uploads. Avatar uploads **must** go through a server-side upload endpoint using the server-only `IMGBB_API_KEY` (never exposed to browser bundles). Store the returned HTTPS image URL in the user record.

### Bangladesh Geocode

Use the approved Bangladesh district and upazila dataset.

### AI Chatbot

Deferred until the final development phase.

No AI provider, model, or chatbot package will be selected during the current architecture phase.

## 11. Security Requirements

- Keep secrets in environment variables (`IMGBB_API_KEY` strictly server-only; never expose secrets via `NEXT_PUBLIC_` variables).
- Never commit `.env` files.
- Validate request bodies using Zod.
- Verify JWT signatures and claims (`iss`, `aud`, `exp`) via JWKS.
- Check live user role and status.
- Enforce authorization in Express, not only in frontend UI.
- Restrict CORS to the exact frontend origin.
- Verify Stripe webhook signatures and perform idempotent Checkout Session verification on redirect.
- Avoid exposing stack traces or secrets in API responses.
- Prevent duplicate payment records using a unique transaction identifier.
- Use targeted database updates.
- Protect against unauthorized role escalation during registration.

## 12. Environment Variables

### Client

- `MONGODB_URI`
- `MONGODB_DB_NAME`
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `IMGBB_API_KEY` (server-only, used by the server-side avatar upload endpoint; never `NEXT_PUBLIC_`)
- `NEXT_PUBLIC_API_URL`

### Server

- `MONGODB_URI`
- `MONGODB_DB_NAME`
- `CLIENT_ORIGIN`
- `BETTER_AUTH_JWKS_URL`
- `JWT_ISSUER`
- `JWT_AUDIENCE`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`

Additional environment variables may be added when required by verified integrations.

Use `.env.example` with placeholder values only.

## 13. Development Phases

1. Final architecture approval and documentation.
2. Frontend and backend project scaffolding.
3. Database connection and Better Auth setup.
4. Registration, login, session persistence, and JWT verification.
5. Public homepage and shared UI.
6. User profile and dashboard layouts.
7. Donation request creation and management.
8. Admin and volunteer functionality.
9. Donor search and funding integration.
10. Optional features and final AI chatbot.
11. Full assignment audit, testing, deployment, and documentation.

Each feature must be tested and audited against its requirement ID before being marked complete.

## 14. Git Commit Strategy

- Minimum 20 meaningful client commits.
- Minimum 12 meaningful server commits.
- Use descriptive commit messages.
- Avoid artificial or empty commits.
- Commit after meaningful, tested units of work.
- Keep implementation status updated in `IMPLEMENTATION_TRACKER.md`.

## 15. Architecture Approval Checklist

- [x] Next.js App Router + TypeScript.
- [x] Express + TypeScript.
- [x] MongoDB Atlas.
- [x] MongoDB Native Driver.
- [x] Better Auth + MongoDB Adapter.
- [x] Better Auth JWT Plugin.
- [x] Shared database and separate connection pools.
- [x] String-based Better Auth user ID reference strategy.
- [x] Separate Vercel deployments.
- [x] Stripe Test Mode (webhook + idempotent redirect verification).
- [x] Provider-independent payment architecture.
- [x] ImgBB avatar upload via server-side endpoint (`IMGBB_API_KEY`).
- [x] Bangladesh geocode data.
- [x] AI chatbot deferred to the final phase.
- [ ] Final owner approval.
- [ ] Verify package versions and official integration APIs before coding.
- [ ] Resolve `ADMIN-06` (Content Management): no separate CMS will be built; remains out of scope until assignment expectations are clarified.
