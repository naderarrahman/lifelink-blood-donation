# LifeLink — Implementation Tracker

> **Primary Requirements Source:** [`docs/REQUIREMENTS.md`](./REQUIREMENTS.md)
> **Authoritative Assignment Spec:** [`docs/ASSIGNMENT.md`](./ASSIGNMENT.md)
> **Project Context:** [`docs/PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md)

---

## 1. Governance & Status Definitions

### Completion Rule
> **Mandatory Rule:** A feature or requirement is **not** considered complete until its implementation is finished **and** passes the **Requirement Auditor's** review (`Implementation Status: Implemented` **and** `Audit Status: Passed`).

### Explicit Exclusion Tracking Rule
- An `Explicit Exclusion` requirement is **not** a feature to build.
- For **`AUTH-05`**, mark `Implementation Status` as `Implemented` only after verifying that the excluded features (email verification, forgot/reset password, and social login) are **not** implemented or enforced.
- Mark `Audit Status` as `Passed` only after the **Requirement Auditor** confirms their absence.

### Status Legend
- **Implementation Status:** `Not Started` | `In Progress` | `Implemented` | `Blocked`
- **Audit Status:** `Not Audited` | `Passed` | `Failed` | `Needs Fix`

---

## 2. Progress Summary

> **Maintenance Rule:** All counts below **must** be updated whenever any requirement changes Implementation Status or Audit Status.

| Metric | Count | Notes |
| :--- | :---: | :--- |
| **Total Tracked Requirements** | **77** | `66` Mandatory, `7` Challenge, `3` Optional, `1` Explicit Exclusion |
| **Completed Implementation (`Implemented`)** | **0** | Must be updated as features are built |
| **Pending Implementation (`Not Started` / `In Progress` / `Blocked`)** | **77** | `77` Not Started, `0` In Progress, `0` Blocked |
| **Passed Audits (`Passed`)** | **0** | Feature complete only when `Implemented` + `Passed` |
| **Failed / Needs Fix Audits (`Failed` / `Needs Fix`)** | **0** | `0` Failed, `0` Needs Fix (`77` Not Audited) |

---

## 3. Repository Commit Target Tracker

Per [`docs/ASSIGNMENT.md`](./ASSIGNMENT.md) (`SUB-01`, `SUB-02`), client and server commits are tracked separately with meaningful, descriptive commit messages:

| Scope | Minimum Target | Current Count | Status | Notes |
| :--- | :---: | :---: | :--- | :--- |
| **Client (`client/`)** | **>= 20 meaningful commits** | `0` | `Not Started` | Track descriptive frontend commits separately from server commits |
| **Server (`server/`)** | **>= 12 meaningful commits** | `0` | `Not Started` | Track descriptive backend commits separately from client commits |

---

## 4. Phased Implementation Roadmap

### Phase 1: Foundation, Environment & Database Architecture

| Requirement ID | Feature / Task | Priority / Classification | Implementation Status | Audit Status | Dependencies | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-03** | Secure frontend configuration keys via environment variables (`.env*`, gitignored) | Mandatory | Not Started | Not Audited | None | Keep `IMGBB_API_KEY` server-only (no `NEXT_PUBLIC_IMGBB_API_KEY`); only public URLs in `NEXT_PUBLIC_` |
| **SEC-04** | Secure MongoDB credentials and backend secrets via environment variables | Mandatory | Not Started | Not Audited | None | Covers MongoDB URI, JWT secret, payment & AI provider keys |
| **DB-01** | Connect MongoDB with Express.js (modular pattern) and BetterAuth MongoDB Adapter | Mandatory | Not Started | Not Audited | `SEC-04` | Selected: TypeScript, MongoDB Atlas, MongoDB Native Node.js Driver; shared DB (`MONGODB_DB_NAME`) with separate connection pools per Vercel project |
| **DB-02** | Support promoting a user to `admin` via direct MongoDB editing | Mandatory | Not Started | Not Audited | `DB-01` | Editing `role` to `"admin"` in DB must grant Admin access on subsequent requests/sessions |
| **DB-03** | Persist user, donation request, and funding data models/collections | Mandatory | Not Started | Not Audited | `DB-01` | Must support recent-3 sorting, filtering, pagination, and total aggregations |

---

### Phase 2: Authentication, Security & Role Enforcement

| Requirement ID | Feature / Task | Priority / Classification | Implementation Status | Audit Status | Dependencies | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **AUTH-07** | Implement BetterAuth + MongoDB Adapter + JWT with Role-Based Authentication | Mandatory | Not Started | Not Audited | `DB-01`, `SEC-03`, `SEC-04` | Better Auth + MongoDB Adapter + Official JWT Plugin; verify issuer/audience/JWKS & string ID mapping against installed version before coding |
| **SEC-01** | Implement JWT token verification middleware protecting all private Express APIs | Challenge | Not Started | Not Audited | `AUTH-07` | Verify Bearer JWT via `jose` + Better Auth JWKS (`BETTER_AUTH_JWKS_URL`, `JWT_ISSUER`, `JWT_AUDIENCE`); return `401` if invalid |
| **CHAL-04** | JWT Verification on Private APIs (Challenge entry cross-referenced with `SEC-01`) | Challenge | Not Started | Not Audited | `SEC-01` | Preserved as separate ID per `REQUIREMENTS.md`; verified alongside `SEC-01` |
| **SEC-02** | Enforce server-side RBAC (`donor`, `volunteer`, `admin`) and status (`active`/`blocked`) checks | Mandatory | Not Started | Not Audited | `SEC-01`, `DB-03` | Return `403 Forbidden` for unauthorized roles or blocked-user restrictions |
| **AUTH-03** | Integrate Bangladesh district and upazila geocode data (`nuhil/bangladesh-geocode`) | Mandatory | Not Started | Not Audited | None | Shared selector data for registration, profile, search, and donation request forms |
| **AUTH-01** | Build public Registration page (`/register`) | Mandatory | Not Started | Not Audited | `AUTH-07`, `SEC-03` | Route: `/register` |
| **AUTH-02** | Registration form (`email`, `name`, `avatar` via ImageBB, `blood group`, `district`, `upazila`, `password`, `confirm_password`) | Mandatory | Not Started | Not Audited | `AUTH-01`, `AUTH-03` | 8 blood group options (`A+`..`O-`); avatar uploaded via server-side ImgBB endpoint (`IMGBB_API_KEY`) returning HTTPS URL |
| **AUTH-04** | Assign default role `"donor"` and status `"active"` on registration | Mandatory | Not Started | Not Audited | `AUTH-01`, `DB-03` | Default role finalized as `"donor"` |
| **AUTH-05** | Exclude email verification, forgot/reset password, and social login requirements | Explicit Exclusion | Not Started | Not Audited | `AUTH-01`, `AUTH-06` | Do not enforce email verification or password-reset gates; social login not required |
| **AUTH-06** | Build public Login page (`/login`) with `email`, `password`, and bidirectional `/login` <-> `/register` links | Mandatory | Not Started | Not Audited | `AUTH-07` | Route: `/login` |
| **AUTH-08** | Ensure logged-in users stay authenticated and are not redirected to Login on private route reload | Mandatory | Not Started | Not Audited | `AUTH-07` | Must hold for `/dashboard/*`, Funding, and Request Details reloads |

---

### Phase 3: Design System, UI/UX Standards & Public Pages

| Requirement ID | Feature / Task | Priority / Classification | Implementation Status | Audit Status | Dependencies | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UI-01** | Original, recruiter-appealing design with pleasing contrast, alignment, and spacing | Mandatory | Not Started | Not Audited | None | Selected: shadcn/ui; no "gobindo" or cloned template design |
| **UI-02** | Consistent main heading typography (font, size, color) across all sections | Mandatory | Not Started | Not Audited | `UI-01` | Define and apply shared heading tokens across public & dashboard views |
| **UI-03** | Balanced paragraph spacing and readable body copy | Mandatory | Not Started | Not Audited | `UI-01` | Consistent line-height and vertical rhythm |
| **UI-04** | Uniform image sizes, aspect ratios, and spacing in grids and content blocks | Mandatory | Not Started | Not Audited | `UI-01` | Applies across Home, requests, cards, and avatars |
| **UI-05** | Consistent button styling matching Home Page across the entire app | Mandatory | Not Started | Not Audited | `UI-01` | Shared primary/secondary button variants |
| **UI-06** | Consistent navbar logo/heading style and size matching Home Page | Mandatory | Not Started | Not Audited | `UI-01` | Identical logo rendering wherever public navbar appears |
| **UI-07** | Equal height and width for all cards in grid sections | Mandatory | Not Started | Not Audited | `UI-01` | Services, featured items, donation cards must align uniformly |
| **UI-08** | Use new **X** logo instead of old Twitter bird icon | Mandatory | Not Started | Not Audited | `UI-01` | Audit footer and all social icon placements |
| **UI-09** | Full responsiveness across mobile, tablet, and desktop viewports | Mandatory | Not Started | Not Audited | `UI-01` | No horizontal overflow or clipped forms/tables/modals |
| **PUB-01** | Home Page (`/`) Navbar (logged-out: logo, donation requests, login; logged-in: logo, donation requests, funding, avatar dropdown with dashboard & logout) | Mandatory | Not Started | Not Audited | `AUTH-07`, `UI-06`, `UI-09` | Dropdown must allow navigating to `/dashboard` and logging out cleanly |
| **PUB-02** | Home Page (`/`) Banner with heading, `"Join as a donor"` button (-> Register), and `"Search Donors"` button (-> Search) | Mandatory | Not Started | Not Audited | `UI-02`, `UI-05`, `AUTH-01`, `CHAL-01` | Verify both CTA redirects |
| **PUB-03** | Home Page (`/`) Featured section relevant to Blood Donation Network | Mandatory | Not Started | Not Audited | `UI-04`, `UI-07` | Original domain-relevant content |
| **PUB-04** | Home Page (`/`) Contact Us section with contact form (stored in MongoDB) and contact number | Mandatory | Not Started | Not Audited | `UI-01`, `UI-09` | Form submissions persisted to `contactMessages` collection in MongoDB |
| **PUB-05** | Home Page (`/`) Footer with theme-relevant useful links and X logo | Mandatory | Not Started | Not Audited | `UI-08`, `UI-09` | Include useful navigation links |
| **PUB-06** | Public Blood Donation Requests page (`/donation-requests`) showing **only** `pending` requests | Mandatory | Not Started | Not Audited | `DB-03`, `UI-09` | Route: `/donation-requests` |
| **PUB-07** | Public request items display `recipient name`, `location`, `blood group`, `date`, `time`, and `view` button | Mandatory | Not Started | Not Audited | `PUB-06`, `UI-07` | Supports card or tabular view |
| **PUB-08** | Clicking `view` goes to private Blood Donation Request Details page (redirects to Login if unauthenticated) | Mandatory | Not Started | Not Audited | `PUB-07`, `AUTH-06`, `REQ-06` | Unauthenticated users must redirect to Login |

---

### Phase 4: Core Donation Request Workflows & Private Details

| Requirement ID | Feature / Task | Priority / Classification | Implementation Status | Audit Status | Dependencies | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **REQ-01** | Create Donation Request (`/dashboard/create-donation-request`) form with all required fields and `request` button | Mandatory | Not Started | Not Audited | `AUTH-03`, `SEC-01`, `DB-03` | `requester name`/`email` read-only; `recipient name`, `district`, `upazila`, `hospital name`, `full address line`, `blood group`, `date`, `time`, `request message` |
| **REQ-02** | Omit `donation status` field from create form and default status to `"pending"` | Mandatory | Not Started | Not Audited | `REQ-01` | Status enforced as `"pending"` on creation |
| **REQ-03** | Prevent `"blocked"` users from creating donation requests (only `"active"` users allowed) | Mandatory | Not Started | Not Audited | `REQ-01`, `SEC-02` | Enforce on both frontend form/route and backend POST endpoint |
| **REQ-06** | Private Blood Donation Request Details page (`/donation-requests/[id]`) showing all request creation fields | Mandatory | Not Started | Not Audited | `SEC-01`, `DB-03`, `AUTH-08` | Route: `/donation-requests/[id]` |
| **REQ-07** | `Donate` button + confirmation modal (`donor name`, `donor email` read-only, `confirm`) updating status `pending` -> `inprogress` | Mandatory | Not Started | Not Audited | `REQ-06` | Saves donor `name` and `email` upon confirmation |
| **DONOR-08** | Donor workflow to respond/donate on pending request via Details page modal (`pending` -> `inprogress`) | Mandatory | Not Started | Not Audited | `REQ-07`, `AUTH-07` | Verifies donor role flow end-to-end |
| **REQ-04** | Edit Donation Request page (`/dashboard/my-donation-requests/[id]/edit`, `update donation request` button) accessible via table `edit` button | Mandatory | Not Started | Not Audited | `REQ-01`, `SEC-02` | Route: `/dashboard/my-donation-requests/[id]/edit` |
| **REQ-05** | Delete Donation Request flow with confirmation modal before DB deletion | Mandatory | Not Started | Not Audited | `DB-03`, `SEC-02` | Canceling modal keeps record; confirming deletes from MongoDB |

---

### Phase 5: Dashboard Shell & Donor Experience

| Requirement ID | Feature / Task | Priority / Classification | Implementation Status | Audit Status | Dependencies | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UI-10** | Full-width responsive Dashboard layout with **sidebar** (not top navbar), consistent theme, and user profile section | Mandatory | Not Started | Not Audited | `UI-01`, `UI-09`, `AUTH-08` | Must adapt cleanly to mobile/tablet drawers |
| **UI-11** | Dashboard charts and graphs for quick data visualization | Mandatory | Not Started | Not Audited | `UI-10` | Mandatory dashboard charts (`UI-11`); optional Admin daily/weekly/monthly charts tracked under `OPT-03`; charting library pending |
| **DONOR-01** | Shared Profile page (`/dashboard/profile`) displaying `name`, `email`, `avatar`, `address` (`district`, `upazila`), `blood group` | Mandatory | Not Started | Not Audited | `UI-10`, `AUTH-03`, `SEC-01` | Accessible to Donor, Volunteer, and Admin |
| **DONOR-02** | Profile `Edit` / `Save` toggle state machine (`email` always non-editable) | Mandatory | Not Started | Not Audited | `DONOR-01` | Supports avatar re-upload via server-side ImgBB upload flow (`IMGBB_API_KEY`) |
| **DONOR-03** | Donor Dashboard Home (`/dashboard`) welcome message with logged-in user's name | Mandatory | Not Started | Not Audited | `UI-10`, `AUTH-08` | Donor role view of `/dashboard` |
| **DONOR-04** | Donor Dashboard Home max 3 recent own donation requests table (hidden if user has 0 requests) | Mandatory | Not Started | Not Audited | `DONOR-03`, `REQ-01` | Must completely hide section when donor has no requests |
| **DONOR-05** | Recent requests table columns, conditional donor info (`inprogress`), conditional `done`/`cancel` buttons, `edit`, `delete`, `view` | Mandatory | Not Started | Not Audited | `DONOR-04`, `REQ-04`, `REQ-05`, `REQ-06` | `done`/`cancel` visible ONLY while `inprogress`; hidden when `done` or `canceled` |
| **DONOR-06** | `"view my all request"` button below 3 recent requests navigating to `/dashboard/my-donation-requests` | Mandatory | Not Started | Not Audited | `DONOR-04`, `DONOR-07` | Direct navigation CTA |
| **DONOR-07** | My Donation Requests (`/dashboard/my-donation-requests`) full table + status filter (`pending`, `inprogress`, `done`, `canceled`) | Mandatory | Not Started | Not Audited | `UI-10`, `DONOR-05` | Shows all own requests with all row actions |
| **CHAL-02** | Implement pagination on `/dashboard/my-donation-requests` | Challenge | Not Started | Not Audited | `DONOR-07` | Works alongside status filtering |

---

### Phase 6: Admin & Volunteer Management Dashboards

| Requirement ID | Feature / Task | Priority / Classification | Implementation Status | Audit Status | Dependencies | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **ADMIN-01** | Admin Dashboard Home (`/dashboard`) welcome section + 3 stat cards (`total user (Donors)`, `total funding`, `total blood donation request`) | Mandatory | Not Started | Not Audited | `UI-10`, `SEC-02`, `DB-03`, `FUND-03` | Each card needs relevant icon, count number, and title |
| **VOL-01** | Volunteer Dashboard Home (`/dashboard`) matching Admin Dashboard Home | Mandatory | Not Started | Not Audited | `ADMIN-01`, `SEC-02` | Displays welcome section and all 3 stat cards including total funding |
| **ADMIN-02** | Admin-only All Users page (`/dashboard/all-users`) with `active`/`blocked` status filtering and optional pagination | Mandatory | Not Started | Not Audited | `UI-10`, `SEC-02` | Non-admins blocked at route and API levels |
| **ADMIN-03** | All Users table columns (`user avatar`, `user email`, `user name`, `user role`, `user status`) | Mandatory | Not Started | Not Audited | `ADMIN-02` | All 5 fields rendered per row |
| **ADMIN-04** | All Users actions (`block`, `unblock`, `make volunteer`, `make admin`; 3-dot dropdown recommended) | Mandatory | Not Started | Not Audited | `ADMIN-03`, `SEC-02` | Updates status/role in MongoDB and refreshes UI |
| **ADMIN-05** | Admin All Blood Donation Requests (`/dashboard/all-blood-donation-request`) full management across all users | Mandatory | Not Started | Not Audited | `UI-10`, `SEC-02`, `DONOR-07`, `REQ-04`, `REQ-05` | Supports filtering, pagination, status updates, edit, delete, and view |
| **VOL-02** | Volunteer All Blood Donation Requests (`/dashboard/all-blood-donation-request`) viewing and status filtering | Mandatory | Not Started | Not Audited | `UI-10`, `SEC-02`, `DB-03` | Same table & filter UX as Admin view |
| **VOL-03** | Volunteer strict permission restriction: view/filter + status update ONLY (`pending` -> `inprogress` -> `done`); cannot create, edit, delete, cancel, or perform other request actions | Mandatory | Not Started | Not Audited | `VOL-02`, `SEC-02` | Admin retains full request-management permissions; enforce UI & API `403` for restricted volunteer actions |
| **ADMIN-06** | Admin Content Management capability | Mandatory | Not Started | Not Audited | `SEC-02` | **Unresolved / Out of Scope:** Do not invent or build a separate CMS unless assignment expectations are clarified |

---

### Phase 7: Funding, Payment Integration & Challenge Features

| Requirement ID | Feature / Task | Priority / Classification | Implementation Status | Audit Status | Dependencies | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FUND-01** | Private Funding page (`/funding`) displaying all user funds in table (`user name`, `fund amount`, `funding date`) | Mandatory | Not Started | Not Audited | `SEC-01`, `DB-03`, `AUTH-08` | Route: `/funding` |
| **FUND-02** | `Give Fund` button + payment gateway integration (**SSLCommerz** recommended or **Stripe**) | Mandatory | Not Started | Not Audited | `FUND-01`, `SEC-04` | Selected: Stripe Test Mode (provider-independent adapter); webhook + idempotent redirect Checkout Session verification with unique `transactionId` |
| **FUND-03** | Total Funding aggregation displayed on Admin and Volunteer Dashboard Home pages | Challenge | Not Started | Not Audited | `FUND-02`, `ADMIN-01`, `VOL-01` | Reflects sum of completed funding records |
| **CHAL-05** | Total Funding Display (Challenge entry cross-referenced with `FUND-03`) | Challenge | Not Started | Not Audited | `FUND-03` | Preserved as separate ID per `REQUIREMENTS.md`; verified alongside `FUND-03` |
| **CHAL-01** | Public Search Page (`/search-donors`) (`blood group`, `district`, `upazila`, `search` button; empty by default until searched) | Challenge | Not Started | Not Audited | `AUTH-03`, `DB-03`, `UI-09` | Route: `/search-donors`; cards show `avatar`, `name`, `blood group`, `district`, `upazila`; exclude `blocked` users |
| **CHAL-03** | AI-Powered Blood Donation Chatbot (eligibility, prep, process, aftercare + healthcare-professional disclaimer) | Challenge | Not Started | Not Audited | `SEC-04`, `UI-09` | **Deferred to final phase;** AI provider/SDK and UI placement (widget vs page) remain Pending |

---

### Phase 8: Optional Enhancements

| Requirement ID | Feature / Task | Priority / Classification | Implementation Status | Audit Status | Dependencies | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OPT-01** | Website animations using **Framer Motion** or **AOS** | Optional | Not Started | Not Audited | `UI-01`, `UI-09` | Pending library selection between Framer Motion and AOS |
| **OPT-02** | Download donor search results as PDF from Search page (HTML-to-PDF) | Optional | Not Started | Not Audited | `CHAL-01` | Pending HTML-to-PDF library selection |
| **OPT-03** | Daily, weekly, and monthly donation request charts on Admin Dashboard Home | Optional | Not Started | Not Audited | `ADMIN-01`, `UI-11` | Backed by DB date aggregations |

---

### Phase 9: Deployment, Documentation & Submission Readiness

| Requirement ID | Feature / Task | Priority / Classification | Implementation Status | Audit Status | Dependencies | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DEP-01** | Production backend deployed and running with zero CORS, 404, or 504 errors | Mandatory | Not Started | Not Audited | `SEC-01`, `SEC-04`, `DB-01` | Selected: Separate Vercel project for `server/` |
| **DEP-02** | Production live URL loads cleanly on Landing (`/`) with no runtime/console errors | Mandatory | Not Started | Not Audited | `DEP-01`, `PUB-01`..`PUB-05` | Selected: Separate Vercel project for `client/` |
| **DEP-03** | Reloading any route in production throws no 404 or application errors | Mandatory | Not Started | Not Audited | `DEP-02` | Verify hard refresh across all public and private routes |
| **DEP-04** | Reloading any private route while logged in does not redirect user to Login | Mandatory | Not Started | Not Audited | `DEP-03`, `AUTH-08` | Verify across `/dashboard/*`, Funding, and Details routes in production |
| **DOC-01** | Complete root `README.md` (project name, purpose, live URL, key features, all npm packages used) | Mandatory | Not Started | Not Audited | `DEP-02` | Update continuously as packages and features are added |
| **SUB-01** | Maintain `>= 20` meaningful client commits with descriptive messages | Mandatory | Not Started | Not Audited | All `client/` work | Tracked in Section 3 |
| **SUB-02** | Maintain `>= 12` meaningful server commits with descriptive messages | Mandatory | Not Started | Not Audited | All `server/` work | Tracked in Section 3 |
| **SUB-03** | Originality verification (not similar to any module, conceptual session, or prior assignment project) | Mandatory | Not Started | Not Audited | `UI-01`, All phases | Final uniqueness review prior to submission |

---

## 16. Implementation Pass (2026-12-19) — code complete, audit pending

Full implementation landed in `client/` and `server/` (see `docs/AI_IMPLEMENTATION_PROGRESS.md`). Row statuses above were **not** flipped to Passed: per the completion rule, each requirement still needs the auditor's/manual review (especially with real MongoDB/Stripe/Gemini credentials, which were absent locally — root `.env` is empty, no `client/.env.local` or `server/.env` exists yet).

Implemented (pending audit): UI-01..11 (tokens, sidebar, CSS-bar chart), AUTH-01..04/06..08 (Better Auth + JWT plugin + JWKS; AUTH-05 exclusions honored), PUB-01..08, DONOR-01..08, VOL-01..03, ADMIN-01..05 (ADMIN-06 out of scope per approved decision), REQ-01..07, FUND-01..03 (Stripe test mode + webhook + verify fallback; live webhook verification pending `whsec_` setup), SEC-01..04, DB-01..03, CHAL-01..05, DOC-01. OPT-02 approximated via print/PDF on search results; OPT-01/OPT-03 partially covered (30-day chart) — auditor to judge. DEP-01..04 and SUB-01..03 remain open (no deployment, no new commits per instructions).
