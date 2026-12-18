# LifeLink — Project Context

> **Single Source of Truth:** [`docs/ASSIGNMENT.md`](./ASSIGNMENT.md) is the authoritative specification for all functional, UI/UX, security, deployment, and submission requirements. Nothing in this document overrides `docs/ASSIGNMENT.md`.

---

## 1. Project Identity & Purpose

- **Project Name:** LifeLink
- **Full Name:** LifeLink Blood Donation Network
- **Tagline:** Connecting blood donors. Saving lives.
- **Project Type:** Full-stack Blood Donation Application (`Assignment-10_CAT_0002`)
- **Primary Goal:** Help people find blood donors and manage blood donation requests through a seamless, user-friendly platform covering donor registration, donation request workflows, donor/user management, funding, content management, and role-based access control (RBAC).

---

## 2. Target Users & Role-Based Access Control (RBAC)

Every user has a `role` and a `status` (default `"active"`, can be toggled to `"blocked"` by an Admin).

| Role | Default / Assignment | Capabilities & Restrictions |
| :--- | :--- | :--- |
| **Donor** (`donor`) | Assigned automatically on public registration | Register, log in, maintain own profile (including avatar re-upload via server-side ImgBB endpoint), view public pending requests, respond to (`donate` on) pending requests, create donation requests (only when `status === "active"`), and manage their own donation requests (view, edit, delete, mark `done` or `canceled` when `inprogress`). |
| **Volunteer** (`volunteer`) | Promoted from Donor by Admin | Shares the Admin Dashboard Home (welcome banner + 3 statistics cards, including total funding). On **All Blood Donation Requests**, can **only** view/filter all requests and update donation status (`pending` -> `inprogress` -> `done`). Cannot create, edit, delete, cancel, or perform other request-management actions. |
| **Admin** (`admin`) | Promoted directly in the database (initial setup) or from Donor/Volunteer by another Admin | Full access: Dashboard Home statistics & charts, All Users management (filter by `active`/`blocked`, block/unblock, make volunteer, make admin), All Blood Donation Requests management (full Donor-level CRUD/status privileges across all users' requests). *(Note: `ADMIN-06` Content Management is unresolved/out of scope until clarified; no separate CMS will be built.)* |

> **Blocked Users:** Users with `status === "blocked"` cannot create donation requests. Only `"active"` users may create donation requests.

---

## 3. Core Features & Routes

### 3.1 Public Routes

1. **Home Page (`/`)**
   - **Navbar:**
     - *Logged out:* Logo, Donation Requests link, Login link.
     - *Logged in:* Logo, Donation Requests link, Funding link, User Avatar with dropdown (`Dashboard`, `Logout`).
   - **Banner:** Main heading with **Join as a donor** button (redirects to registration) and **Search Donors** button (redirects to search page).
   - **Featured Section:** Original, domain-relevant featured content designed for the blood donation platform.
   - **Contact Us Section:** Contact form (submissions stored in MongoDB) and contact number.
   - **Footer:** Theme-consistent footer with useful links; must use the new **X** logo (not the old Twitter bird).

2. **Authentication (`/login`, `/register`)**
   - **Registration:** Public signup assigning default role `"donor"` and status `"active"`.
     - Required fields: `email`, `name`, `avatar` (uploaded via **ImageBB**), `blood group` (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), `district` (select), `upazila` (select), `password`, `confirm_password`.
     - District and upazila options sourced from [`bangladesh-geocode`](https://github.com/nuhil/bangladesh-geocode).
     - **Explicit Exclusions:** Do **not** enforce email verification or forgot/reset password flows; social login is **not** required.
   - **Login:** Email and password authentication, with bidirectional navigation links between Login and Registration pages.

3. **Blood Donation Requests (`/donation-requests` — Public)**
   - Lists all **`pending`** donation requests only (card or tabular view).
   - Each item shows: `recipient name`, `location` (district/upazila), `blood group`, `date`, `time`, and a `view` button.
   - Clicking `view` navigates to the private **Blood Donation Request Details** page (unauthenticated users are redirected to Login).

4. **Search Donors Page (`/search-donors` — Public — Challenge Requirement)**
   - Form fields: `blood group` (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), `district` (select), `upazila` (select), and `search` button.
   - Shows no donor list on initial load; displays matching donors (`avatar`, `name`, `blood group`, `district`, `upazila`) below only after submitting the search form. Blocked users are excluded from search results.

5. **AI-Powered Blood Donation Chatbot (Challenge Requirement)**
   - Interactive AI chatbot answering questions on blood donation basics (donor eligibility, preparation, donation process, aftercare).
   - Must deliver clear, accessible answers and clarify that users should consult a healthcare professional for personal medical advice.

### 3.2 Private Routes (Authenticated & Reload-Safe)

> **Reload & Routing Guarantee:** Reloading any route must never throw an error, and logged-in users must **not** be redirected to Login when reloading any private route.

1. **Blood Donation Request Details Page (`/donation-requests/[id]` — Private)**
   - Displays all fields submitted when the request was created.
   - Includes a **Donate** button that opens a confirmation modal containing `donor name` (read-only, logged-in user), `donor email` (read-only, logged-in user), and a **Confirm** button.
   - Confirming updates the request status from `pending` to `inprogress` and attaches the donor's information (`name`, `email`).

2. **Funding Page (`/funding` — Private)**
   - Tabular list of all user contributions (`user name`, `fund amount`, `funding date`).
   - Top **Give Fund** button enabling users to donate money to the organization via **Stripe** or **SSLCommerz**.
   - Aggregated total funding must be displayed on the Admin and Volunteer Dashboard Home pages (challenge requirement).

3. **Dashboard Layout (`/dashboard/...`)**
   - Uses a **responsive sidebar** (not a top navbar), full-width layout, consistent theme, user profile section, and charts/graphs for quick data visualization.
   - **Profile (`/dashboard/profile`) — All Roles:**
     - Displays `name`, `email`, `avatar`, `address` (`district`, `upazila`), and `blood group` in a form.
     - Initially read-only with a top **Edit** button. Clicking **Edit** unlocks editable fields (excluding `email`, which must remain non-editable) and shows a **Save** button. Saving persists updates to MongoDB and restores the read-only state with the **Edit** button.
   - **Dashboard Home (`/dashboard`):**
     - *Donor:* Welcome message with the user's name + up to **3 most recent** donation requests created by the user in tabular format (entire section hidden if the user has no requests) + **View my all request** button navigating to `/dashboard/my-donation-requests`.
       - Table items: `recipient name`, `recipient location` (`district` and `upazila`), `donation date`, `donation time`, `blood group`, `donation status` (`pending`, `inprogress`, `done`, `canceled`), `donor information` (`name`, `email` shown while `inprogress`), `done` & `cancel` buttons (visible **only** when `inprogress`), `edit` button (routes to edit page with `update donation request` button), `delete` button (with confirmation modal), and `view` button (routes to details page).
     - *Admin & Volunteer:* Welcome section + 3 featured statistics cards (icon, count, title) for **Total Users (Donors)**, **Total Funding**, and **Total Blood Donation Requests**, accompanied by dashboard charts/graphs.
   - **My Donation Requests (`/dashboard/my-donation-requests`) — Donor:**
     - Displays all donation requests created by the logged-in donor with the same columns and actions as the Dashboard Home table.
     - Includes **pagination** (challenge requirement) and **status filtering** (`pending`, `inprogress`, `done`, `canceled`).
   - **Create Donation Request (`/dashboard/create-donation-request`) — Active Users:**
     - Form fields: `requester name` (read-only), `requester email` (read-only), `recipient name`, `recipient district` (select), `recipient upazila` (select), `hospital name`, `full address line`, `blood group` (`A+`..`O-`), `donation date`, `donation time`, `request message`, and `request` button.
     - `donation status` is omitted from the form and defaults to `"pending"`.
     - Blocked users are prevented from creating requests.
   - **All Users (`/dashboard/all-users`) — Admin Only:**
     - Tabular view of all users (pagination supported) with status filtering (`active`, `blocked`).
     - Row data: `user avatar`, `user email`, `user name`, `user role`, `user status`.
     - Row actions (recommended: three-dot dropdown menu): `Block` (when `active`), `Unblock` (when `blocked`), `Make Volunteer` (donor -> volunteer), `Make Admin` (donor/volunteer -> admin).
   - **All Blood Donation Requests (`/dashboard/all-blood-donation-request`) — Admin & Volunteer:**
     - *Admin:* Same table, pagination, status filtering (`pending`, `inprogress`, `done`, `canceled`), and full actions as My Donation Requests across all users' requests.
     - *Volunteer:* Can **only** view all requests (with filtering) and update donation status; all other management actions are restricted.

### 3.3 Optional / Bonus Features

- UI animations using **Framer Motion** or **AOS**.
- Download search results as a **PDF** from the Search page (HTML-to-PDF export).
- **Daily, weekly, and monthly** donation request charts on the Admin Dashboard Home page.

---

## 4. Technical Direction & Architecture

### 4.1 Stack Overview

| Layer | Direction / Requirement | Status |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router) | Decided |
| **Frontend Language** | TypeScript (`README.md`) / JS or TS (`ASSIGNMENT.md`) | Decided (TypeScript) |
| **UI Component Library** | shadcn/ui (Tailwind CSS + Radix UI) | Decided |
| **Backend Framework** | Express.js using **modular pattern** | Decided |
| **Backend Language** | TypeScript | Decided |
| **Database** | MongoDB Atlas (shared database across deployments) | Decided |
| **MongoDB Client / ODM** | MongoDB Native Node.js Driver | Decided |
| **Auth & Authorization** | Better Auth + Better Auth MongoDB Adapter + Official JWT Plugin + `jose` | Decided (verify installed package versions/claims before coding) |
| **Validation** | Zod (Express runtime request validation) | Decided |
| **Payment Gateway** | Stripe Test Mode (provider-independent gateway adapter; webhook + idempotent redirect verification) | Decided |
| **Avatar Storage** | ImgBB via server-side upload endpoint (`IMGBB_API_KEY` server-only) | Decided |
| **AI Chatbot Provider** | Deferred until the final development phase | **Deferred / Pending** |
| **Charts / Animations / PDF** | Charting library; Framer Motion or AOS (optional); HTML-to-PDF (optional) | **Pending** |
| **Production Hosting** | Two separate Vercel projects (`client/` and `server/`) sharing MongoDB Atlas | Decided |

### 4.2 Architectural Principles

- **Decoupled Client/Server & Separate Pools:** `client/` (Next.js App Router) and `server/` (Express.js REST API) deploy as two separate Vercel projects connecting to the same MongoDB Atlas database (`MONGODB_DB_NAME`) with separate module-scoped `MongoClient` connection pools.
- **Modular Backend:** `server/` follows a modular pattern separating domain features (e.g., users, donors, donation requests, funding/payments, dashboard stats, payment webhooks) with dedicated route, controller, service, database, Zod validation, and type layers.
- **JWT & RBAC Security:** Better Auth manages same-origin sessions in `client/`, while `server/` verifies Bearer JWTs via Better Auth's JWKS endpoint (`jose`, `BETTER_AUTH_JWKS_URL`, `JWT_ISSUER`, `JWT_AUDIENCE`) and checks live user `role` and `status` (`active` vs. `blocked`) in MongoDB Atlas.
- **Environment Security:** All secrets (`MONGODB_URI`, `BETTER_AUTH_SECRET`, `IMGBB_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, future AI keys) remain strictly server-side in `.env` files and are never exposed via `NEXT_PUBLIC_` variables. Avatar uploads go through a server-side upload endpoint.
- **Idempotent Payment Verification:** Stripe Test Mode uses both webhook signature verification and an idempotent server-side Checkout Session verification fallback on redirect, preventing duplicate funding records via a unique `transactionId`.
- **UI/UX Consistency:** Recruiter-grade, original design (no template/module cloning) with strong color contrast, uniform card heights/widths and image sizing, consistent typography and button styling across public and dashboard pages, and full mobile/tablet/desktop responsiveness.

---

## 5. Repository Structure & Folder Responsibilities

```text
lifelink-blood-donation/
├── client/          # Next.js App Router frontend
├── server/          # Express.js modular backend API
├── docs/            # Project documentation & specs (ASSIGNMENT.md, PROJECT_CONTEXT.md, etc.)
└── README.md        # Project overview, live URL, features, setup, and npm package list
```

- **`client/`**: Next.js App Router pages (public pages, auth routes, private dashboard routes), reusable UI components, BetterAuth/JWT client integration, Bangladesh geocode data/selectors, ImageBB upload helpers, payment checkout flow, and AI chatbot interface.
- **`server/`**: Express.js application bootstrap, MongoDB connection setup, JWT verification & RBAC middleware, CORS configuration, and domain modules (auth/users, donation requests, funding/payments, statistics, chatbot).
- **`docs/`**: Permanent project specifications, architecture context, and tracking documentation.

---

## 6. Development Workflow & Delivery Rules

1. **Spec-Driven Implementation:** Verify all features, field names, route paths, and role permissions against [`docs/ASSIGNMENT.md`](./ASSIGNMENT.md) and [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md) before coding.
2. **Finalize Remaining Decisions & Ambiguities:** Resolve `ADMIN-06` (Content Management — out of scope until clarified; no separate CMS) and deferred choices (charting library, optional features, final-phase AI chatbot provider) before implementing those modules.
3. **Commit Discipline:** Maintain at least **20 meaningful commits** in `client/` and **12 meaningful commits** in `server/` with clear, descriptive commit messages.
4. **Documentation:** Keep `README.md` updated with project name, purpose, production live URL, key features, and npm packages used across client and server.
5. **Pre-Submission Verification:**
   - Test production build and live deployment for zero CORS, 404, or 504 errors.
   - Verify hard reloads on all public and private routes (logged-in users must remain authenticated and stay on the private route).
   - Audit every role (`donor`, `volunteer`, `admin`) and user status (`active`, `blocked`) end-to-end.
