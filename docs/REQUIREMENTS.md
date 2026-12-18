# LifeLink — Requirements Specification

> **Single Source of Truth:** [`docs/ASSIGNMENT.md`](./ASSIGNMENT.md) (`Assignment-10_CAT_0002` — Blood Donation Application).
> **Context Reference:** [`docs/PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md).
>
> **Legend:**
> - **Classification:** `Mandatory` | `Challenge` | `Optional` | `Explicit Exclusion`
> - **Area:** `Frontend` | `Backend` | `Full-stack` | `Documentation` | `Deployment`
> - **`Needs Clarification`:** Explicitly flags ambiguities in `docs/ASSIGNMENT.md` without inventing requirements.

---

## 1. UI / UX (`UI`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **UI-01** | Create an original, recruiter-appealing design with pleasing color contrast, balanced spacing, and proper alignment (avoiding cluttered/"gobindo" layouts). | Visual hierarchy, contrast, padding, and alignment are clean and consistent across all pages, with no visual clutter or overlapping elements. | Frontend | Mandatory |
| **UI-02** | Maintain consistent main heading typography (font, size, color) across all sections. | All section headings share the same defined font family, size scale, and color tokens. | Frontend | Mandatory |
| **UI-03** | Keep paragraph spacing balanced and body text easily readable. | Body copy uses readable line-height, font size, and consistent vertical rhythm across sections. | Frontend | Mandatory |
| **UI-04** | Maintain uniform image sizes and spacing, including equal image dimensions in grid layouts. | All images within grids and content blocks render with consistent aspect ratios, dimensions, and gaps without distortion. | Frontend | Mandatory |
| **UI-05** | Use the same button style as the Home Page consistently throughout the application. | Primary and secondary buttons across all pages follow the Home Page button styling. | Frontend | Mandatory |
| **UI-06** | Keep navbar heading/logo style and size consistent with the Home Page. | Navbar brand/logo renders identically in size and styling wherever the public navbar is displayed. | Frontend | Mandatory |
| **UI-07** | Keep all cards equal height and width in grid sections (services, features, requests, etc.). | Cards within any grid row/section share uniform width and height regardless of text length. | Frontend | Mandatory |
| **UI-08** | Use the new **X** logo instead of the old Twitter bird icon. | Social links in the footer/UI display the X logo; no old Twitter bird icon is used anywhere. | Frontend | Mandatory |
| **UI-09** | Ensure full responsiveness across mobile, tablet, and desktop viewports. | All public pages, auth forms, modals, and tables adapt cleanly to mobile, tablet, and desktop without horizontal overflow or clipped controls. | Frontend | Mandatory |
| **UI-10** | Dashboard layout must use a **sidebar** (not a top navbar), be full-width, follow a consistent color theme, include a user profile section, and be responsive for mobile and tablet screens. | All `/dashboard/*` routes render a full-width sidebar layout (collapsible/drawer on mobile and tablet) with a visible user profile section and no top navbar. | Frontend | Mandatory |
| **UI-11** | Dashboard UI must include charts and graphs for quick data visualization. | Dashboard displays visual charts/graphs styled with the application's color theme. **[Needs Clarification:** Exact mandatory chart types/metrics on Dashboard Home beyond the optional Admin daily/weekly/monthly chart are not specified in `ASSIGNMENT.md`.] | Frontend | Mandatory |

---

## 2. Authentication (`AUTH`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **AUTH-01** | Implement public **Registration** page allowing users to create an account. | Unauthenticated visitors can access the registration page, submit valid details, and create a new user record. **[Needs Clarification:** Exact public route path (e.g., `/register`) is not specified.] | Full-stack | Mandatory |
| **AUTH-02** | Registration form must include: `email`, `name`, `avatar` (uploaded via **ImageBB**), `blood group` selector (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), `district` select, `upazila` select, `password`, and `confirm_password`. | All 8 fields are present, validated (including `password === confirm_password`), and avatar files upload to ImageBB returning a stored image URL. | Full-stack | Mandatory |
| **AUTH-03** | Populate `district` and `upazila` select options using Bangladesh geocode data (`nuhil/bangladesh-geocode`). | Registration, profile, search, and request forms load accurate Bangladesh districts and corresponding upazilas. | Frontend | Mandatory |
| **AUTH-04** | Newly registered users receive default role `"donor"` (or `"user"`) and default status `"active"`. | Creating an account via registration persists `role` as `"donor"` (or `"user"`) and `status` as `"active"`. **[Needs Clarification:** `ASSIGNMENT.md` says `"donor"` or `"user"`; `"donor"` is used in subsequent role actions.] | Backend | Mandatory |
| **AUTH-05** | Email verification, forgot/reset password, and social login are **not** required (do not enforce email verification or forgot/reset password flows). | Registered users can log in immediately without email verification; forgot/reset password and social login are not required and no email verification or password-reset gate blocks access. | Full-stack | Explicit Exclusion |
| **AUTH-06** | Implement public **Login** page with `email` and `password` login and bidirectional navigation between Login and Registration pages. | Registered users can sign in with email and password; Login links to Registration and Registration links to Login. **[Needs Clarification:** Exact route path (e.g., `/login`) is not specified.] | Full-stack | Mandatory |
| **AUTH-07** | Implement authentication and authorization using **BetterAuth**, **MongoDB Adapter**, and **JWT with Role-Based Authentication**. | Sessions/tokens integrate BetterAuth with MongoDB and issue/verify JWT credentials carrying user identity and role for Express API authorization. **[Needs Clarification:** Exact BetterAuth-to-Express JWT token handoff mechanism is a pending architectural decision.] | Full-stack | Mandatory |
| **AUTH-08** | Logged-in users must remain authenticated and **must not** be redirected to Login when reloading any private route. | Hard-reloading `/dashboard`, `/dashboard/*`, Funding, or Request Details keeps the user authenticated and renders the requested page. | Full-stack | Mandatory |

---

## 3. Public Pages (`PUB`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **PUB-01** | **Home Page (`/`) Navbar:** Before login, display `logo`, `donation requests` link, and `login` link. After login, display `logo`, `donation requests` link, `funding` link, and `user avatar` with dropdown containing `dashboard` and `logout` button. | Navbar dynamically switches between logged-out and logged-in links/dropdown; clicking `logout` ends the session cleanly. | Frontend | Mandatory |
| **PUB-02** | **Home Page (`/`) Banner:** Display a heading with `"Join as a donor"` button (redirects to Registration page) and `"Search Donors"` button (redirects to Search page). | Both CTA buttons render in the hero banner and navigate to Registration and Search pages respectively. | Frontend | Mandatory |
| **PUB-03** | **Home Page (`/`) Featured Section:** Include an original, domain-relevant featured section. | Home page renders a structured, blood-donation-themed featured section with equal-sized cards/images. | Frontend | Mandatory |
| **PUB-04** | **Home Page (`/`) Contact Us Section:** Include a contact form and a contact number. | Contact section displays a visible contact number and a functional contact form. **[Needs Clarification:** Whether contact form submission persists to MongoDB, triggers email, or shows client-side confirmation is not specified.] | Frontend | Mandatory |
| **PUB-05** | **Home Page (`/`) Footer:** Include a theme-relevant footer with useful links and the X logo. | Footer renders useful navigation/resource links, matches the site theme, and uses the X icon. | Frontend | Mandatory |
| **PUB-06** | **Public Blood Donation Requests Page:** Display **only** `pending` donation requests (card or tabular view). | Non-pending requests (`inprogress`, `done`, `canceled`) are excluded from this public view. **[Needs Clarification:** Exact route path (e.g., `/donation-requests`) is not specified.] | Full-stack | Mandatory |
| **PUB-07** | Each item on the Public Blood Donation Requests Page must show `recipient name`, `location`, `blood group`, `date`, `time`, and a `view` button. | Every listed pending request displays all 5 data fields and a `view` action button. | Frontend | Mandatory |
| **PUB-08** | Clicking `view` on a public donation request navigates to the private **Blood Donation Request Details** page; unauthenticated users are redirected to Login. | Authenticated users open the details page; unauthenticated users are redirected to the Login page. | Frontend | Mandatory |

---

## 4. Donor (`DONOR`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **DONOR-01** | **Donor Profile (`/dashboard/profile`):** Shared profile page (all roles) showing `name`, `email`, `avatar`, `address` (`district`, `upazila`), and `blood group` in a form. | Form displays all user profile fields accurately on load. | Full-stack | Mandatory |
| **DONOR-02** | **Profile Edit/Save State Machine:** Form is initially non-editable with an `Edit` button at the top. Clicking `Edit` makes fields editable (except `email`, which must remain non-editable) and shows a `Save` button. Saving persists changes to the database and returns the form to non-editable state with the `Edit` button. | `email` cannot be edited even in edit mode; clicking `Save` updates MongoDB and restores read-only mode with the `Edit` button visible. **[Needs Clarification:** Whether `avatar` editing in profile supports ImageBB file upload is not explicitly stated.] | Full-stack | Mandatory |
| **DONOR-03** | **Donor Dashboard Home (`/dashboard`):** Display a welcome message including the logged-in donor's name. | Welcome banner greets the authenticated user by name. | Frontend | Mandatory |
| **DONOR-04** | **Donor Recent Requests Section (`/dashboard`):** Below the welcome section, show a maximum of **3 recent donation requests** created by the logged-in donor in tabular format; hide this entire section if the donor has not created any requests yet. | Donors with >=1 requests see up to 3 most recent own requests; donors with 0 requests do not see the table section. | Full-stack | Mandatory |
| **DONOR-05** | **Recent Requests Table Columns & Status Actions:** Each row shows `recipient name`, `recipient location` (`district` and `upazila` only), `donation date`, `donation time`, `blood group`, `donation status` (`pending`, `inprogress`, `done`, `canceled`), `donor information` (`name`, `email` shown while `inprogress`), `done` & `cancel` buttons (shown **only** while status is `inprogress`, hidden for `done`/`canceled`), `edit` button, `delete` button, and `view` button. | All columns, conditional `donor information`, and conditional `done`/`cancel` buttons behave strictly according to request status (`inprogress` -> `done` or `canceled`). | Full-stack | Mandatory |
| **DONOR-06** | **View All Requests CTA (`/dashboard`):** Below the 3 recent requests, display a `"view my all request"` button linking to `/dashboard/my-donation-requests`. | Clicking the button navigates to `/dashboard/my-donation-requests`. | Frontend | Mandatory |
| **DONOR-07** | **My Donation Requests (`/dashboard/my-donation-requests`):** Display all donation requests created by the logged-in donor in tabular format with the same columns and actions as `/dashboard`, plus status filtering (`pending`, `inprogress`, `done`, `canceled`). | Donor sees all own requests, can filter by any of the 4 statuses, and can perform all row actions. | Full-stack | Mandatory |
| **DONOR-08** | **Respond / Donate to Pending Request:** On the private Blood Donation Request Details page, logged-in users can click `Donate`, confirm in the modal, and claim the request (`pending` -> `inprogress`). | Confirming donation updates status to `inprogress` and records the logged-in user's `name` and `email` as donor information. | Full-stack | Mandatory |

---

## 5. Volunteer (`VOL`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **VOL-01** | **Volunteer Dashboard Home (`/dashboard`):** Displays the same page as Admin Dashboard Home (welcome message + 3 statistic cards: `total user (Donors)`, `total funding`, `total blood donation request`). | Logged-in volunteers see the welcome banner and all 3 statistic cards with icons, counts, and titles. | Full-stack | Mandatory |
| **VOL-02** | **Volunteer All Blood Donation Requests (`/dashboard/all-blood-donation-request`):** Displays all users' blood donation requests with status filtering (`pending`, `inprogress`, `done`, `canceled`). | Volunteers can view and filter all donation requests across all users. | Full-stack | Mandatory |
| **VOL-03** | **Volunteer Permission Restriction:** On `/dashboard/all-blood-donation-request`, volunteers are allowed **only** to view/filter all requests and **update the donation status only**. All other management actions (e.g., edit details, delete request, user management) are restricted on both UI and API. | Edit/delete controls and `/dashboard/all-users` are inaccessible to volunteers; backend rejects non-status modifications from volunteer accounts with HTTP 403. **[Needs Clarification:** Section 2.1 notes Volunteers "Can create and manage donation requests", while Section 4.3 restricts All Blood Donation Request actions to view/filter and status updates; also exact allowed status transitions for volunteers are not specified.] | Full-stack | Mandatory |

---

## 6. Admin (`ADMIN`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **ADMIN-01** | **Admin Dashboard Home (`/dashboard`):** Displays the welcome section and 3 featured statistic cards (each with relevant icon, count number, and title): `total user (Donors)`, `total funding`, and `total blood donation request`. | All 3 cards display accurate database-backed totals with icons and titles. | Full-stack | Mandatory |
| **ADMIN-02** | **All Users Page (`/dashboard/all-users`):** Admin-only page displaying all users in tabular format with status filtering (`active`, `blocked`) and optional pagination. | Table lists all users, filters cleanly by `active` and `blocked`, and restricts access to `admin` role only. | Full-stack | Mandatory |
| **ADMIN-03** | **All Users Table Columns:** Every row displays `user avatar`, `user email`, `user name`, `user role`, and `user status`. | All 5 fields render accurately in each user row. | Frontend | Mandatory |
| **ADMIN-04** | **All Users Management Actions (three-dot dropdown recommended):** Provide `block` button (when status is `active`, sets status to `blocked`), `unblock` button (when status is `blocked`, sets status to `active`), `make volunteer` button (changes `donor` to `volunteer`), and `make admin` button (changes `donor` or `volunteer` to `admin`). | Each action updates the target user's status or role in MongoDB and refreshes UI state; non-admins are blocked from calling these endpoints. | Full-stack | Mandatory |
| **ADMIN-05** | **All Blood Donation Requests (`/dashboard/all-blood-donation-request`):** Admin has the same table, filtering, pagination, and full CRUD/status capabilities as Donor's My Donation Requests, applied across **all users'** donation requests. | Admins can view, filter, update status, edit, delete (with confirmation modal), and view details for any user's donation request. | Full-stack | Mandatory |
| **ADMIN-06** | **Content Management (Admin Capability):** Section 1 and Section 2.1 mention "content management" under Admin capabilities. | **[Needs Clarification:** No specific content/blog management routes, fields, or APIs are defined in `docs/ASSIGNMENT.md`.] | Full-stack | Mandatory |

---

## 7. Donation Requests (`REQ`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-01** | **Create Donation Request (`/dashboard/create-donation-request`):** Form contains `requester name` (read-only), `requester email` (read-only), `recipient name`, `recipient district` (select), `recipient upazila` (select), `hospital name`, `full address line`, `blood group` (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), `donation date`, `donation time`, `request message`, and `request` submit button. | All fields are present, `requester name`/`email` are prefilled and read-only, and submitting creates a new donation request in MongoDB. | Full-stack | Mandatory |
| **REQ-02** | **Default Status on Creation:** Do **not** include a `donation status` input field in the create form; set `donation status` to `"pending"` by default. | No status input appears on `/dashboard/create-donation-request`, and newly created records store `status: "pending"`. | Full-stack | Mandatory |
| **REQ-03** | **Blocked User Restriction:** Only `"active"` users may create donation requests; `"blocked"` users are prevented from creating requests. | Both UI and backend API reject donation request creation by users with `status === "blocked"`. | Full-stack | Mandatory |
| **REQ-04** | **Edit Donation Request Flow:** Clicking `edit` on an allowed donation request redirects to an edit page where fields can be updated by clicking `update donation request`. | Authorized owner or Admin can edit request fields, submit `update donation request`, and persist updates to MongoDB. **[Needs Clarification:** Exact edit route path (e.g., `/dashboard/edit-donation-request/[id]`) is not specified.] | Full-stack | Mandatory |
| **REQ-05** | **Delete Donation Request Flow:** Clicking `delete` opens a confirmation modal; confirming deletes the request from the database. | Canceling the modal preserves the record; confirming deletes it from MongoDB and updates the table. | Full-stack | Mandatory |
| **REQ-06** | **Blood Donation Request Details Page (Private):** Displays all fields provided during request creation (`requester name`, `requester email`, `recipient name`, `recipient district`, `recipient upazila`, `hospital name`, `full address line`, `blood group`, `donation date`, `donation time`, `request message`, status, and donor info if `inprogress`). | All creation fields render accurately; unauthenticated access redirects to Login. **[Needs Clarification:** Exact route path (e.g., `/donation-requests/[id]`) is not specified.] | Full-stack | Mandatory |
| **REQ-07** | **Donate Modal & Status Transition:** Details page displays a `Donate` button; clicking opens a modal with `donor name` (read-only), `donor email` (read-only), and a `confirm` button. Confirming updates status from `pending` to `inprogress`. | Modal pre-fills read-only logged-in donor name and email; confirming transitions `pending` -> `inprogress` and persists donor info. | Full-stack | Mandatory |

---

## 8. Funding (`FUND`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **FUND-01** | **Funding Page (Private):** Displays all user funds in tabular format with `user name` (donor of the fund), `fund amount`, and `funding date`. | Only authenticated users can access the page; table lists all recorded contributions accurately. **[Needs Clarification:** Exact route path (e.g., `/funding`) is not specified.] | Full-stack | Mandatory |
| **FUND-02** | **Give Fund Payment Flow:** Include a `Give Fund` button at the top of the Funding page allowing users to donate funds via **Stripe** or **SSLCommerz** (recommended). | Clicking `Give Fund` initiates a real sandbox/test payment flow with Stripe or SSLCommerz and records successful transactions in MongoDB. **[Needs Clarification:** Final selection between SSLCommerz and Stripe is pending.] | Full-stack | Mandatory |
| **FUND-03** | **Total Funding Aggregation:** Calculate and display total funding on the Admin and Volunteer Dashboard Home pages. | Total funding card on `/dashboard` (Admin & Volunteer) dynamically reflects the sum of completed funding records. | Full-stack | Challenge |

---

## 9. Security (`SEC`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | **JWT API Protection:** Implement JWT token verification middleware to protect all private backend APIs. | Requests to protected endpoints without a valid JWT return `401 Unauthorized`; valid tokens resolve authenticated user context. | Backend | Challenge |
| **SEC-02** | **Server-Side RBAC & Status Enforcement:** Enforce role permissions (`donor`, `volunteer`, `admin`) and user status (`active` vs `blocked`) on backend routes, not just frontend UI. | Unauthorized role actions return `403 Forbidden` and blocked users cannot create donation requests via direct API calls. | Backend | Mandatory |
| **SEC-03** | **Environment Variable Protection (Frontend):** Secure all frontend configuration keys using environment variables. | No API keys, auth secrets, or ImageBB keys are hardcoded in `client/` source files; `.env*` files are gitignored. | Frontend | Mandatory |
| **SEC-04** | **Environment Variable Protection (Backend / Database):** Secure MongoDB credentials and backend secrets using environment variables. | MongoDB URI/credentials, JWT secrets, and payment/AI keys load exclusively from environment variables in `server/` and are excluded from Git. | Backend | Mandatory |

---

## 10. Database (`DB`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **DB-01** | Use **MongoDB** as the primary database integrated with **Express.js** (modular pattern) and **BetterAuth MongoDB Adapter**. | Server connects cleanly to MongoDB using credentials from environment variables and stores auth, user, request, and funding collections. | Backend | Mandatory |
| **DB-02** | Support direct database editing to promote a user to `admin` role. | Updating a user document's `role` field to `"admin"` in MongoDB grants Admin permissions immediately on subsequent requests/sessions. | Backend | Mandatory |
| **DB-03** | Persist user records (`name`, `email`, `avatar`, `bloodGroup`, `district`, `upazila`, `role`, `status`), donation requests (all creation fields + `status` + `donor` info), and funding records (`userName`, `userEmail`/reference, `amount`, `date`/payment metadata). | All entities persist accurately with timestamps/ordering to support recent-3 queries, filtering, pagination, and total aggregations. | Backend | Mandatory |

---

## 11. Deployment (`DEP`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **DEP-01** | Production backend must run reliably with **zero CORS, 404, or 504 errors**. | All production API calls from the deployed frontend succeed with proper CORS headers and valid responses. | Deployment | Mandatory |
| **DEP-02** | Production live URL must load cleanly without errors on Landing (`/`). | Visiting the deployed live URL renders the Home Page with zero console/runtime errors or broken assets. | Deployment | Mandatory |
| **DEP-03** | Reloading any route in production must not throw 404 or application errors. | Hard-refreshing every public and private route returns HTTP 200 and renders properly. | Deployment | Mandatory |
| **DEP-04** | Reloading any private route while logged in must not redirect the user to Login. | Authenticated users refreshing `/dashboard/*`, Funding, or Request Details stay on the route without flickering/redirecting to Login. | Deployment | Mandatory |

---

## 12. Documentation (`DOC`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **DOC-01** | Root `README.md` must include **project name**, **purpose**, **live URL**, **key features**, and **all npm packages used**. | `README.md` is complete, accurate, and updated regularly throughout development stages. | Documentation | Mandatory |

---

## 13. Submission (`SUB`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **SUB-01** | Maintain **at least 20 meaningful commits** on the client side with descriptive messages. | Client repository/directory history contains `>= 20` meaningful, descriptive commits. | Frontend | Mandatory |
| **SUB-02** | Maintain **at least 12 meaningful commits** on the server side with descriptive messages. | Server repository/directory history contains `>= 12` meaningful, descriptive commits. | Backend | Mandatory |
| **SUB-03** | Project must be original and **not similar** to any module, conceptual session, or prior assignment project. | UI design, codebase structure, and copy are uniquely authored for LifeLink. | Full-stack | Mandatory |

---

## 14. Challenge and Optional Features (`CHAL` / `OPT`)

| ID | Requirement | Acceptance Criterion | Area | Classification |
| :--- | :--- | :--- | :--- | :--- |
| **CHAL-01** | **Public Search Page:** Search form with `blood group` (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), `district` select, `upazila` select, and `search` button. No donor data is shown by default; after submitting the form, matching donors are displayed below. | Initial visit shows only the search form; submitting displays matching donors matching the selected criteria. **[Needs Clarification:** Exact route path (e.g., `/search`), displayed donor card fields, and whether blocked donors are excluded are not specified.] | Full-stack | Challenge |
| **CHAL-02** | **My Donation Requests Pagination:** Implement pagination on `/dashboard/my-donation-requests` (fallback to single table only if pagination is not implemented). | Users can navigate across pages of their donation requests cleanly alongside status filtering. | Full-stack | Challenge |
| **CHAL-03** | **AI-Powered Blood Donation Chatbot:** Allow users to ask questions and receive basic blood donation knowledge (donor eligibility, preparation, donation process, aftercare) with easy-to-understand answers and a clear disclaimer to consult a healthcare professional for personal medical advice. | Chatbot responds accurately and understandably to blood donation queries and includes a healthcare-professional medical advice disclaimer. **[Needs Clarification:** UI placement (floating widget vs dedicated page) and AI provider/model are pending decisions.] | Full-stack | Challenge |
| **CHAL-04** | **JWT Verification on Private APIs:** Cross-referenced with `SEC-01`. | Protected Express endpoints enforce valid JWT verification. | Backend | Challenge |
| **CHAL-05** | **Total Funding Display:** Cross-referenced with `FUND-03`. | Admin and Volunteer Dashboard Home pages display aggregated total funding. | Full-stack | Challenge |
| **OPT-01** | **UI Animations:** Add animations across the website using **Framer Motion** or **AOS**. | Smooth, accessible animations enhance key sections/transitions without harming responsiveness or readability. | Frontend | Optional |
| **OPT-02** | **Export Search Results as PDF:** Download donor search results as a PDF from the Search page (HTML-to-PDF). | Clicking a download/export PDF button on Search results generates and downloads a readable PDF of the displayed donors. | Frontend | Optional |
| **OPT-03** | **Admin Time-Series Donation Chart:** Implement daily, weekly, and monthly donation request charts on the Admin Dashboard Home page. | Admin Dashboard Home renders interactive/switchable daily, weekly, and monthly donation request charts backed by database counts. | Full-stack | Optional |

---

## 15. Needs Clarification Summary

The following items are ambiguous or left open in [`docs/ASSIGNMENT.md`](./ASSIGNMENT.md) and should be resolved before or during implementation planning:

1. **Content Management (`ADMIN-06`):** Mentioned in Section 1 and Section 2.1, but no pages, fields, or endpoints are specified.
2. **Default Role Name (`AUTH-04`):** Specified as `"donor"` or `"user"` in Section 3.1; standardize consistently (recommended: `"donor"`, matching Section 2.1 and `"make volunteer"`).
3. **Unspecified Route Paths (`AUTH-01`, `AUTH-06`, `PUB-06`, `REQ-04`, `REQ-06`, `FUND-01`, `CHAL-01`):** Only `/`, `/dashboard`, `/dashboard/profile`, `/dashboard/my-donation-requests`, `/dashboard/create-donation-request`, `/dashboard/all-users`, and `/dashboard/all-blood-donation-request` are named explicitly. Exact paths for Login, Register, Public Requests, Request Details, Edit Request, Funding, and Search must be standardized.
4. **Volunteer Scope (`VOL-03`):** Clarify how Section 2.1 ("Can create and manage donation requests") aligns with Section 4.3 (restricted solely to viewing/filtering and updating donation status on `/dashboard/all-blood-donation-request`), and define permitted status transitions for Volunteers.
5. **Contact Us Form (`PUB-04`):** Clarify whether form submission saves to MongoDB, sends an email, or only displays a confirmation toast/message.
6. **Profile Avatar Editing (`DONOR-02`):** Clarify whether editing profile supports ImageBB re-upload for avatar updates.
7. **Search Page Details (`CHAL-01`):** Clarify exact donor fields displayed in search results and confirm filtering out `"blocked"` users.
8. **Mandatory Dashboard Charts (`UI-11` vs `OPT-03`):** Clarify which charts are required on Dashboard Home as part of `UI-11` versus the optional Admin daily/weekly/monthly chart (`OPT-03`).
9. **Pending Stack Choices:** UI library (Hero UI / DaisyUI / shadcn/ui), backend language (TypeScript / JavaScript), MongoDB client/ODM, BetterAuth-to-Express JWT architecture, Payment provider (SSLCommerz vs. Stripe), AI chatbot provider/placement, and hosting platforms.
