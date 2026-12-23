# LifeLink — Requirements Specification

> **Single Source of Truth:** [`docs/ASSIGNMENT.md`](./ASSIGNMENT.md) (`Assignment-10_CAT_0002` — Blood Donation Application).
> **Context Reference:** [`docs/PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md).
>
> **Legend:**
> - **Classification:** `Mandatory` | `Challenge` | `Optional` | `Explicit Exclusion`
> - **Area:** `Frontend` | `Backend` | `Full-stack` | `Documentation` | `Deployment`
> - **`Needs Clarification`:** Explicitly flags ambiguities in `docs/ASSIGNMENT.md` without inventing requirements.
> - **Implementation Status:** `Implemented` | `Partial` | `Not implemented` | `Cannot verify` — audited against the code at commit `9b34191` on 23 Dec 2026 (see §16). `Implemented` means present in code (frontend and/or backend, as applicable); runtime-only claims (live deployment, reload behaviour, visual quality) are marked `Cannot verify` where they cannot be confirmed from this repository. Implementation choices made where `ASSIGNMENT.md` is silent are flagged as implementation notes, not assignment requirements.

---

## 1. UI / UX (`UI`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **UI-01** | Create an original, recruiter-appealing design with pleasing color contrast, balanced spacing, and proper alignment (avoiding cluttered/"gobindo" layouts). | Visual hierarchy, contrast, padding, and alignment are clean and consistent across all pages, with no visual clutter or overlapping elements. | Frontend | Mandatory | Cannot verify |
| **UI-02** | Maintain consistent main heading typography (font, size, color) across all sections. | All section headings share the same defined font family, size scale, and color tokens. | Frontend | Mandatory | Partial |
| **UI-03** | Keep paragraph spacing balanced and body text easily readable. | Body copy uses readable line-height, font size, and consistent vertical rhythm across sections. | Frontend | Mandatory | Partial |
| **UI-04** | Maintain uniform image sizes and spacing, including equal image dimensions in grid layouts. | All images within grids and content blocks render with consistent aspect ratios, dimensions, and gaps without distortion. | Frontend | Mandatory | Partial |
| **UI-05** | Use the same button style as the Home Page consistently throughout the application. | Primary and secondary buttons across all pages follow the Home Page button styling. | Frontend | Mandatory | Partial |
| **UI-06** | Keep navbar heading/logo style and size consistent with the Home Page. | Navbar brand/logo renders identically in size and styling wherever the public navbar is displayed. | Frontend | Mandatory | Implemented |
| **UI-07** | Keep all cards equal height and width in grid sections (services, features, requests, etc.). | Cards within any grid row/section share uniform width and height regardless of text length. | Frontend | Mandatory | Partial |
| **UI-08** | Use the new **X** logo instead of the old Twitter bird icon. | Social links in the footer/UI display the X logo; no old Twitter bird icon is used anywhere. | Frontend | Mandatory | Partial |
| **UI-09** | Ensure full responsiveness across mobile, tablet, and desktop viewports. | All public pages, auth forms, modals, and tables adapt cleanly to mobile, tablet, and desktop without horizontal overflow or clipped controls. | Frontend | Mandatory | Partial |
| **UI-10** | Dashboard layout must use a **sidebar** (not a top navbar), be full-width, follow a consistent color theme, include a user profile section, and be responsive for mobile and tablet screens. | All `/dashboard/*` routes render a full-width sidebar layout (collapsible/drawer on mobile and tablet) with a visible user profile section and no top navbar. | Frontend | Mandatory | Partial |
| **UI-11** | Dashboard UI must include charts and graphs for quick data visualization. | Dashboard displays visual charts/graphs styled with the application's color theme. **[Needs Clarification:** Exact mandatory chart types/metrics on Dashboard Home beyond the optional Admin daily/weekly/monthly chart are not specified in `ASSIGNMENT.md`.] | Frontend | Mandatory | Partial |

---

## 2. Authentication (`AUTH`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **AUTH-01** | Implement public **Registration** page (`/register`) allowing users to create an account. | Unauthenticated visitors can access `/register`, submit valid details, and create a new user record. | Full-stack | Mandatory | Implemented |
| **AUTH-02** | Registration form must include: `email`, `name`, `avatar` (uploaded via **ImageBB**), `blood group` selector (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), `district` select, `upazila` select, `password`, and `confirm_password`. | All 8 fields are present, validated (including `password === confirm_password`), and avatar files upload to ImageBB returning a stored image URL. | Full-stack | Mandatory | Partial |
| **AUTH-03** | Populate `district` and `upazila` select options using Bangladesh geocode data (`nuhil/bangladesh-geocode`). | Registration, profile, search, and request forms load accurate Bangladesh districts and corresponding upazilas. | Frontend | Mandatory | Partial |
| **AUTH-04** | Newly registered users receive default role `"donor"` (or `"user"`) and default status `"active"`. | Creating an account via registration persists `role` as `"donor"` (or `"user"`) and `status` as `"active"`. **[Needs Clarification:** `ASSIGNMENT.md` says `"donor"` or `"user"`; `"donor"` is used in subsequent role actions.] | Backend | Mandatory | Implemented |
| **AUTH-05** | Email verification, forgot/reset password, and social login are **not** required (do not enforce email verification or forgot/reset password flows). | Registered users can log in immediately without email verification; forgot/reset password and social login are not required and no email verification or password-reset gate blocks access. | Full-stack | Explicit Exclusion | Implemented |
| **AUTH-06** | Implement public **Login** page (`/login`) with `email` and `password` login and bidirectional navigation between `/login` and `/register`. | Registered users can sign in with email and password at `/login`; `/login` links to `/register` and `/register` links to `/login`. | Full-stack | Mandatory | Implemented |
| **AUTH-07** | Implement authentication and authorization using **BetterAuth**, **MongoDB Adapter**, and **JWT with Role-Based Authentication**. | BetterAuth (MongoDB adapter) issues short-lived JWTs via its JWT plugin; the client fetches a token per API call and sends it as a Bearer credential; the Express server verifies it against BetterAuth's JWKS (`jose`, issuer/audience checked) and re-reads the user's live `role`/`status` from MongoDB rather than trusting token claims. **[Implementation note:** `ASSIGNMENT.md` specifies BetterAuth + MongoDB Adapter + JWT/RBAC but not the token handoff; the mechanism described here is the implemented decision, not an assignment requirement.] | Full-stack | Mandatory | Implemented |
| **AUTH-08** | Logged-in users must remain authenticated and **must not** be redirected to Login when reloading any private route. | Hard-reloading `/dashboard`, `/dashboard/*`, Funding, or Request Details keeps the user authenticated and renders the requested page. | Full-stack | Mandatory | Implemented |

---

## 3. Public Pages (`PUB`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **PUB-01** | **Home Page (`/`) Navbar:** Before login, display `logo`, `donation requests` link, and `login` link. After login, display `logo`, `donation requests` link, `funding` link, and `user avatar` with dropdown containing `dashboard` and `logout` button. | Navbar dynamically switches between logged-out and logged-in links/dropdown; clicking `logout` ends the session cleanly. | Frontend | Mandatory | Implemented |
| **PUB-02** | **Home Page (`/`) Banner:** Display a heading with `"Join as a donor"` button (redirects to Registration page) and `"Search Donors"` button (redirects to Search page). | Both CTA buttons render in the hero banner and navigate to Registration and Search pages respectively. | Frontend | Mandatory | Partial |
| **PUB-03** | **Home Page (`/`) Featured Section:** Include an original, domain-relevant featured section. | Home page renders a structured, blood-donation-themed featured section with equal-sized cards/images. | Frontend | Mandatory | Implemented |
| **PUB-04** | **Home Page (`/`) Contact Us Section:** Include a contact form and a contact number. | Contact section displays a visible contact number and a functional contact form. **[Needs Clarification:** Whether contact form submission persists to MongoDB, triggers email, or shows client-side confirmation is not specified.] | Frontend | Mandatory | Not implemented |
| **PUB-05** | **Home Page (`/`) Footer:** Include a theme-relevant footer with useful links and the X logo. | Footer renders useful navigation/resource links, matches the site theme, and uses the X icon. | Frontend | Mandatory | Partial |
| **PUB-06** | **Public Blood Donation Requests Page (`/donation-requests`):** Display **only** `pending` donation requests (card or tabular view). | Non-pending requests (`inprogress`, `done`, `canceled`) are excluded from `/donation-requests`. | Full-stack | Mandatory | Implemented |
| **PUB-07** | Each item on the Public Blood Donation Requests Page must show `recipient name`, `location`, `blood group`, `date`, `time`, and a `view` button. | Every listed pending request displays all 5 data fields and a `view` action button. | Frontend | Mandatory | Implemented |
| **PUB-08** | Clicking `view` on a public donation request navigates to the private **Blood Donation Request Details** page; unauthenticated users are redirected to Login. | Authenticated users open the details page; unauthenticated users are redirected to the Login page. | Frontend | Mandatory | Implemented |

---

## 4. Donor (`DONOR`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **DONOR-01** | **Donor Profile (`/dashboard/profile`):** Shared profile page (all roles) showing `name`, `email`, `avatar`, `address` (`district`, `upazila`), and `blood group` in a form. | Form displays all user profile fields accurately on load. | Full-stack | Mandatory | Implemented |
| **DONOR-02** | **Profile Edit/Save State Machine:** Form is initially non-editable with an `Edit` button at the top. Clicking `Edit` makes fields editable (except `email`, which must remain non-editable) and shows a `Save` button. Saving persists changes to the database and returns the form to non-editable state with the `Edit` button. | `email` cannot be edited even in edit mode; clicking `Save` updates MongoDB and restores read-only mode with the `Edit` button visible. **[Needs Clarification:** Whether `avatar` editing in profile supports ImageBB file upload is not explicitly stated.] | Full-stack | Mandatory | Implemented |
| **DONOR-03** | **Donor Dashboard Home (`/dashboard`):** Display a welcome message including the logged-in donor's name. | Welcome banner greets the authenticated user by name. | Frontend | Mandatory | Partial |
| **DONOR-04** | **Donor Recent Requests Section (`/dashboard`):** Below the welcome section, show a maximum of **3 recent donation requests** created by the logged-in donor in tabular format; hide this entire section if the donor has not created any requests yet. | Donors with >=1 requests see up to 3 most recent own requests; donors with 0 requests do not see the table section. | Full-stack | Mandatory | Partial |
| **DONOR-05** | **Recent Requests Table Columns & Status Actions:** Each row shows `recipient name`, `recipient location` (`district` and `upazila` only), `donation date`, `donation time`, `blood group`, `donation status` (`pending`, `inprogress`, `done`, `canceled`), `donor information` (`name`, `email` shown while `inprogress`), `done` & `cancel` buttons (shown **only** while status is `inprogress`, hidden for `done`/`canceled`), `edit` button, `delete` button, and `view` button. | All columns, conditional `donor information`, and conditional `done`/`cancel` buttons behave strictly according to request status (`inprogress` -> `done` or `canceled`). | Full-stack | Mandatory | Partial |
| **DONOR-06** | **View All Requests CTA (`/dashboard`):** Below the 3 recent requests, display a `"view my all request"` button linking to `/dashboard/my-donation-requests`. | Clicking the button navigates to `/dashboard/my-donation-requests`. | Frontend | Mandatory | Partial |
| **DONOR-07** | **My Donation Requests (`/dashboard/my-donation-requests`):** Display all donation requests created by the logged-in donor in tabular format with the same columns and actions as `/dashboard`, plus status filtering (`pending`, `inprogress`, `done`, `canceled`). | Donor sees all own requests, can filter by any of the 4 statuses, and can perform all row actions. | Full-stack | Mandatory | Implemented |
| **DONOR-08** | **Respond / Donate to Pending Request:** On the private Blood Donation Request Details page, logged-in users can click `Donate`, confirm in the modal, and claim the request (`pending` -> `inprogress`). | Confirming donation updates status to `inprogress` and records the logged-in user's `name` and `email` as donor information. | Full-stack | Mandatory | Implemented |

---

## 5. Volunteer (`VOL`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **VOL-01** | **Volunteer Dashboard Home (`/dashboard`):** Displays the same page as Admin Dashboard Home (welcome message + 3 statistic cards: `total user (Donors)`, `total funding`, `total blood donation request`). | Logged-in volunteers see the welcome banner and all 3 statistic cards with icons, counts, and titles. | Full-stack | Mandatory | Partial |
| **VOL-02** | **Volunteer All Blood Donation Requests (`/dashboard/all-blood-donation-request`):** Displays all users' blood donation requests with status filtering (`pending`, `inprogress`, `done`, `canceled`). | Volunteers can view and filter all donation requests across all users. | Full-stack | Mandatory | Implemented |
| **VOL-03** | **Volunteer Permission Restriction:** On `/dashboard/all-blood-donation-request`, volunteers are allowed **only** to view/filter all requests and **update the donation status only** (`pending` -> `inprogress` -> `done`). Volunteers cannot create, edit, delete, cancel, or perform other request-management actions; Admin retains full request-management permissions. | Edit, delete, cancel, and create controls and `/dashboard/all-users` are inaccessible to volunteers; backend rejects non-status modifications or disallowed transitions (`canceled`) from volunteer accounts with HTTP 403. **[Discrepancy in `ASSIGNMENT.md`:** §2.1 describes volunteers as able to "create and manage donation requests", while §4.3 restricts them to view/filter + status update only; the implementation follows §4.3.] | Full-stack | Mandatory | Implemented |

---

## 6. Admin (`ADMIN`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **ADMIN-01** | **Admin Dashboard Home (`/dashboard`):** Displays the welcome section and 3 featured statistic cards (each with relevant icon, count number, and title): `total user (Donors)`, `total funding`, and `total blood donation request`. | All 3 cards display accurate database-backed totals with icons and titles. | Full-stack | Mandatory | Partial |
| **ADMIN-02** | **All Users Page (`/dashboard/all-users`):** Admin-only page displaying all users in tabular format with status filtering (`active`, `blocked`) and optional pagination. | Table lists all users, filters cleanly by `active` and `blocked`, and restricts access to `admin` role only. | Full-stack | Mandatory | Implemented |
| **ADMIN-03** | **All Users Table Columns:** Every row displays `user avatar`, `user email`, `user name`, `user role`, and `user status`. | All 5 fields render accurately in each user row. | Frontend | Mandatory | Implemented |
| **ADMIN-04** | **All Users Management Actions (three-dot dropdown recommended):** Provide `block` button (when status is `active`, sets status to `blocked`), `unblock` button (when status is `blocked`, sets status to `active`), `make volunteer` button (changes `donor` to `volunteer`), and `make admin` button (changes `donor` or `volunteer` to `admin`). | Each action updates the target user's status or role in MongoDB and refreshes UI state; non-admins are blocked from calling these endpoints. | Full-stack | Mandatory | Partial |
| **ADMIN-05** | **All Blood Donation Requests (`/dashboard/all-blood-donation-request`):** Admin has the same table, filtering, pagination, and full CRUD/status capabilities as Donor's My Donation Requests, applied across **all users'** donation requests. | Admins can view, filter, update status, edit, delete (with confirmation modal), and view details for any user's donation request. | Full-stack | Mandatory | Implemented |
| **ADMIN-06** | **Content Management (Admin Capability):** Section 1 and Section 2.1 mention "content management" under Admin capabilities. | **Unresolved / Out of Scope for Implementation:** No separate CMS will be invented or built unless the assignment's exact content-management expectations are clarified. | Full-stack | Mandatory | Not implemented |

---

## 7. Donation Requests (`REQ`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-01** | **Create Donation Request (`/dashboard/create-donation-request`):** Form contains `requester name` (read-only), `requester email` (read-only), `recipient name`, `recipient district` (select), `recipient upazila` (select), `hospital name`, `full address line`, `blood group` (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), `donation date`, `donation time`, `request message`, and `request` submit button. | All fields are present, `requester name`/`email` are prefilled and read-only, and submitting creates a new donation request in MongoDB. | Full-stack | Mandatory | Implemented |
| **REQ-02** | **Default Status on Creation:** Do **not** include a `donation status` input field in the create form; set `donation status` to `"pending"` by default. | No status input appears on `/dashboard/create-donation-request`, and newly created records store `status: "pending"`. | Full-stack | Mandatory | Implemented |
| **REQ-03** | **Blocked User Restriction:** Only `"active"` users may create donation requests; `"blocked"` users are prevented from creating requests. | Both UI and backend API reject donation request creation by users with `status === "blocked"`. | Full-stack | Mandatory | Implemented |
| **REQ-04** | **Edit Donation Request Flow (`/dashboard/my-donation-requests/[id]/edit`):** Clicking `edit` on an allowed donation request redirects to `/dashboard/my-donation-requests/[id]/edit` where fields can be updated by clicking `update donation request`. | Authorized owner or Admin can edit request fields at `/dashboard/my-donation-requests/[id]/edit`, submit `update donation request`, and persist updates to MongoDB. | Full-stack | Mandatory | Implemented |
| **REQ-05** | **Delete Donation Request Flow:** Clicking `delete` opens a confirmation modal; confirming deletes the request from the database. | Canceling the modal preserves the record; confirming deletes it from MongoDB and updates the table. | Full-stack | Mandatory | Implemented |
| **REQ-06** | **Blood Donation Request Details Page (`/donation-requests/[id]` — Private):** Displays all fields provided during request creation (`requester name`, `requester email`, `recipient name`, `recipient district`, `recipient upazila`, `hospital name`, `full address line`, `blood group`, `donation date`, `donation time`, `request message`, status, and donor info if `inprogress`). | All creation fields render accurately at `/donation-requests/[id]`; unauthenticated access redirects to `/login`. | Full-stack | Mandatory | Partial |
| **REQ-07** | **Donate Modal & Status Transition:** Details page displays a `Donate` button; clicking opens a modal with `donor name` (read-only), `donor email` (read-only), and a `confirm` button. Confirming updates status from `pending` to `inprogress`. | Modal pre-fills read-only logged-in donor name and email; confirming transitions `pending` -> `inprogress` and persists donor info. | Full-stack | Mandatory | Implemented |

---

## 8. Funding (`FUND`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **FUND-01** | **Funding Page (`/funding` — Private):** Displays all user funds in tabular format with `user name` (donor of the fund), `fund amount`, and `funding date`. | Only authenticated users can access `/funding`; table lists all recorded contributions accurately. | Full-stack | Mandatory | Implemented |
| **FUND-02** | **Give Fund Payment Flow:** Include a `Give Fund` button at the top of the Funding page allowing users to donate funds via **Stripe** or **SSLCommerz** (recommended). | Clicking `Give Fund` initiates a real sandbox/test payment flow with Stripe or SSLCommerz and records successful transactions in MongoDB. **[Implementation note:** `ASSIGNMENT.md` allows Stripe or SSLCommerz; the implementation uses Stripe Checkout with signature-verified webhook and server-side session verification on return, idempotent on `transactionId`. Live keys/webhook secret are deployment configuration and were not verified in this audit.] | Full-stack | Mandatory | Implemented |
| **FUND-03** | **Total Funding Aggregation:** Calculate and display total funding on the Admin and Volunteer Dashboard Home pages. | Total funding card on `/dashboard` (Admin & Volunteer) dynamically reflects the sum of completed funding records. | Full-stack | Challenge | Implemented |

---

## 9. Security (`SEC`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | **JWT API Protection:** Implement JWT token verification middleware to protect all private backend APIs. | Requests to protected endpoints without a valid JWT return `401 Unauthorized`; valid tokens resolve authenticated user context. | Backend | Challenge | Implemented |
| **SEC-02** | **Server-Side RBAC & Status Enforcement:** Enforce role permissions (`donor`, `volunteer`, `admin`) and user status (`active` vs `blocked`) on backend routes, not just frontend UI. | Unauthorized role actions return `403 Forbidden` and blocked users cannot create donation requests via direct API calls. | Backend | Mandatory | Implemented |
| **SEC-03** | **Environment Variable Protection (Frontend):** Secure all frontend configuration keys using environment variables. | No API keys, auth secrets, or ImageBB keys are hardcoded in `client/` source files; `.env*` files are gitignored. | Frontend | Mandatory | Implemented |
| **SEC-04** | **Environment Variable Protection (Backend / Database):** Secure MongoDB credentials and backend secrets using environment variables. | MongoDB URI/credentials, JWT secrets, and payment/AI keys load exclusively from environment variables in `server/` and are excluded from Git. | Backend | Mandatory | Implemented |

---

## 10. Database (`DB`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **DB-01** | Use **MongoDB** as the primary database integrated with **Express.js** (modular pattern) and **BetterAuth MongoDB Adapter**. | Server connects cleanly to MongoDB using credentials from environment variables and stores auth, user, request, and funding collections. | Backend | Mandatory | Implemented |
| **DB-02** | Support direct database editing to promote a user to `admin` role. | Updating a user document's `role` field to `"admin"` in MongoDB grants Admin permissions immediately on subsequent requests/sessions. | Backend | Mandatory | Implemented |
| **DB-03** | Persist user records (`name`, `email`, `avatar`, `bloodGroup`, `district`, `upazila`, `role`, `status`), donation requests (all creation fields + `status` + `donor` info), and funding records (`userName`, `userEmail`/reference, `amount`, `date`/payment metadata). | All entities persist accurately with timestamps/ordering to support recent-3 queries, filtering, pagination, and total aggregations. | Backend | Mandatory | Implemented |

---

## 11. Deployment (`DEP`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **DEP-01** | Production backend must run reliably with **zero CORS, 404, or 504 errors**. | All production API calls from the deployed frontend succeed with proper CORS headers and valid responses. | Deployment | Mandatory | Cannot verify |
| **DEP-02** | Production live URL must load cleanly without errors on Landing (`/`). | Visiting the deployed live URL renders the Home Page with zero console/runtime errors or broken assets. | Deployment | Mandatory | Cannot verify |
| **DEP-03** | Reloading any route in production must not throw 404 or application errors. | Hard-refreshing every public and private route returns HTTP 200 and renders properly. | Deployment | Mandatory | Cannot verify |
| **DEP-04** | Reloading any private route while logged in must not redirect the user to Login. | Authenticated users refreshing `/dashboard/*`, Funding, or Request Details stay on the route without flickering/redirecting to Login. | Deployment | Mandatory | Cannot verify |

---

## 12. Documentation (`DOC`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **DOC-01** | Root `README.md` must include **project name**, **purpose**, **live URL**, **key features**, and **all npm packages used**. | `README.md` is complete, accurate, and updated regularly throughout development stages. | Documentation | Mandatory | Partial |

---

## 13. Submission (`SUB`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **SUB-01** | Maintain **at least 20 meaningful commits** on the client side with descriptive messages. | Client repository/directory history contains `>= 20` meaningful, descriptive commits. | Frontend | Mandatory | Implemented |
| **SUB-02** | Maintain **at least 12 meaningful commits** on the server side with descriptive messages. | Server repository/directory history contains `>= 12` meaningful, descriptive commits. | Backend | Mandatory | Implemented |
| **SUB-03** | Project must be original and **not similar** to any module, conceptual session, or prior assignment project. | UI design, codebase structure, and copy are uniquely authored for LifeLink. | Full-stack | Mandatory | Cannot verify |

---

## 14. Challenge and Optional Features (`CHAL` / `OPT`)

| ID | Requirement | Acceptance Criterion | Area | Classification | Implementation Status |
| :--- | :--- | :--- | :--- | :--- |
| **CHAL-01** | **Public Search Page (`/search-donors`):** Search form with `blood group` (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), `district` select, `upazila` select, and `search` button. No donor data is shown by default; after submitting the form, matching donors are displayed below. | Initial visit to `/search-donors` shows only the search form; submitting displays matching donors matching the selected criteria. **[Needs Clarification:** Displayed donor card fields and whether blocked donors are excluded are not specified.] | Full-stack | Challenge | Partial |
| **CHAL-02** | **My Donation Requests Pagination:** Implement pagination on `/dashboard/my-donation-requests` (fallback to single table only if pagination is not implemented). | Users can navigate across pages of their donation requests cleanly alongside status filtering. | Full-stack | Challenge | Implemented |
| **CHAL-03** | **AI-Powered Blood Donation Chatbot:** Allow users to ask questions and receive basic blood donation knowledge (donor eligibility, preparation, donation process, aftercare) with easy-to-understand answers and a clear disclaimer to consult a healthcare professional for personal medical advice. | Chatbot responds accurately and understandably to blood donation queries and includes a healthcare-professional medical advice disclaimer. **[Needs Clarification:** UI placement (floating widget vs dedicated page) and AI provider/model are pending decisions.] | Full-stack | Challenge | Implemented |
| **CHAL-04** | **JWT Verification on Private APIs:** Cross-referenced with `SEC-01`. | Protected Express endpoints enforce valid JWT verification. | Backend | Challenge | Implemented |
| **CHAL-05** | **Total Funding Display:** Cross-referenced with `FUND-03`. | Admin and Volunteer Dashboard Home pages display aggregated total funding. | Full-stack | Challenge | Implemented |
| **OPT-01** | **UI Animations:** Add animations across the website using **Framer Motion** or **AOS**. | Smooth, accessible animations enhance key sections/transitions without harming responsiveness or readability. | Frontend | Optional | Not implemented |
| **OPT-02** | **Export Search Results as PDF:** Download donor search results as a PDF from the Search page (HTML-to-PDF). | Clicking a download/export PDF button on Search results generates and downloads a readable PDF of the displayed donors. | Frontend | Optional | Partial |
| **OPT-03** | **Admin Time-Series Donation Chart:** Implement daily, weekly, and monthly donation request charts on the Admin Dashboard Home page. | Admin Dashboard Home renders interactive/switchable daily, weekly, and monthly donation request charts backed by database counts. | Full-stack | Optional | Partial |

---

## 15. Needs Clarification Summary

The following items are ambiguous or left open in [`docs/ASSIGNMENT.md`](./ASSIGNMENT.md) and should be resolved before or during implementation planning:

1. **Content Management (`ADMIN-06`):** Mentioned in Section 1 and Section 2.1, but no pages, fields, or endpoints are specified. Marked unresolved/out of scope for implementation (no separate CMS will be built); no content-management UI or endpoint exists in the code.
2. **Default Role Name (`AUTH-04`):** Specified as `"donor"` or `"user"` in Section 3.1; standardize consistently (recommended: `"donor"`, matching Section 2.1 and `"make volunteer"`).
3. **Contact Us Form (`PUB-04`):** Clarify whether form submission saves to MongoDB, sends an email, or only displays a confirmation toast/message. *(Implementation choice: the backend persists submissions to MongoDB (`contactMessages`) with no email sending — but the form component is not rendered on the Home page, so `PUB-04` is **Not implemented** in the UI; see §16.)*
4. **Profile Avatar Editing (`DONOR-02`):** Clarify whether editing profile supports ImageBB re-upload for avatar updates. *(Implementation choice: yes — profile edit re-uploads the avatar via the server-side ImgBB endpoint.)*
5. **Search Page Details (`CHAL-01`):** Clarify exact donor fields displayed in search results and confirm filtering out `"blocked"` users. *(Implementation choice: `blocked` users are excluded server-side; results expose only `avatar`, `name`, `bloodGroup`, `district`, `upazila` — no email/phone/status.)*
6. **Mandatory Dashboard Charts (`UI-11` vs `OPT-03`):** Clarify which charts are required on Dashboard Home as part of `UI-11` versus the optional Admin daily/weekly/monthly chart (`OPT-03`).
7. **Deferred / Pending Choices (implementation outcomes):** No charting library is used (hand-rolled daily bar chart, Admin/Volunteer only); Framer Motion/AOS were not adopted (CSS/Tailwind animations only, `OPT-01`); HTML-to-PDF was not implemented (`window.print()` only, `OPT-02`); the AI chatbot (`CHAL-03`) is a floating widget backed by the Gemini REST API — validity of the configured model/key in production is unverified from this repository.
8. **Volunteer Permissions (`VOL-03`):** §2.1 ("can create and manage donation requests") conflicts with §4.3 (view/filter + status update only). Implementation follows §4.3; confirm which reading the examiner will apply.
9. **Request-Details Privacy (`REQ-06`):** The assignment says the details page shows all creation fields; the implementation redacts `requester email`, `full address`, and donor info for authenticated users who are neither the request owner, an Admin/Volunteer, nor the assigned donor. Confirm this stricter privacy behaviour is acceptable.

---

## 16. Implementation Status Summary (Audit — 23 Dec 2026)

**Method:** `client/` and `server/` source checked requirement-by-requirement against §§1–14 at commit `9b34191`; server tests executed (`npm test` in `server/`: **109 pass, 0 fail**; the client has no test suite); directory commit counts verified with `git rev-list` (`client/`: 36, `server/`: 23). Live URLs were **not** fetched — deployment claims (`DEP-*`, `AUTH-08` reload behaviour) therefore remain `Cannot verify` from this repository.

**Totals (77 rows, including the `CHAL-04`/`CHAL-05` cross-references):** Implemented 43 · Partial 25 · Not implemented 3 · Cannot verify 6.

### Exceptions (Partial / Not implemented / Cannot verify)

| ID | Status | Evidence / discrepancy |
| :--- | :--- | :--- |
| **UI-01** | Cannot verify | Visual appeal/originality is a runtime judgement, not confirmable from code. |
| **UI-02**–**UI-05**, **UI-07** | Partial | Shared tokens/`Button` exist, but hero CTAs and several buttons are bespoke, heading sizes vary per section, and equal-height/image systems are not enforced everywhere. |
| **UI-08**, **PUB-05** | Partial | `XLogo` is defined (`client/components/Footer.tsx:16`) but absent from `SOCIAL_LINKS` (`:45-66`), so it is never rendered; no Twitter bird is used anywhere. |
| **UI-09** | Partial | Responsive classes, drawers and scrollable table wrappers are present in code; per-viewport runtime behaviour was not device-tested. |
| **UI-10** | Partial | Sidebar + mobile drawer exist, but the dashboard also renders a top header bar carrying the profile capsule (`client/components/DashboardShell.tsx:113-218`) — the profile section is not in the sidebar — and content is capped at `max-w-[1440px]` (`:395`). |
| **UI-11** | Partial | Admin/Volunteer home has a hand-rolled daily-last-30 bar chart (`client/app/dashboard/page.tsx:370-397`); the Donor home has no chart, and there is no weekly/monthly series. |
| **AUTH-02** | Partial | Avatar is optional in the UI and a URL-paste alternative bypasses ImageBB; upload happens after sign-up via the session-gated `client/app/api/upload-avatar/route.ts`. |
| **AUTH-03** | Partial | District/upazila options come from a local snapshot (`client/lib/bd-data.json` via `client/lib/geo.ts`), not fetched from `nuhil/bangladesh-geocode`; the Dhaka upazila list is incomplete. |
| **PUB-02** | Partial | Hero CTAs are labelled "Become a Donor"/"Find Blood Donors" instead of the specified "Join as a donor"/"Search Donors" (destinations are correct). |
| **PUB-04** | Not implemented | `client/components/ContactForm.tsx` exists but is never imported; `client/app/page.tsx` renders no contact form or contact number. The backend (`POST /api/contact` → MongoDB) exists but is unused by the UI. |
| **DONOR-03** | Partial | The logged-in user's name appears in the shell header title (`client/components/dashboard-route-meta.ts`), not in the dashboard page's own welcome heading. |
| **DONOR-04** | Partial | Donors with 0 requests see an empty-state section instead of the section being hidden. |
| **DONOR-05**, **DONOR-06** | Partial | Done/cancel/edit/delete/view are provided via a status `<select>` and Manage dropdown (`client/components/RequestTable.tsx`) rather than literal buttons; "view my all request" is a top-right text link, not a button below the table, and is hidden when there are 0 requests. Behaviour is otherwise equivalent. |
| **VOL-01** | Partial | Volunteers share the Admin statistics branch but it is labelled "Admin Overview" with a "Manage Users" button that route guards correctly reject for volunteers. |
| **ADMIN-01**, **VOL-01** | Partial | `totalUsers` counts **all** roles, not donors only (`server/src/modules/users/users.repository.ts:57`). |
| **ADMIN-04** | Partial | "Make Volunteer" is available only through a "Change Role" modal; there is no three-dot dropdown menu (Block/Unblock/Make Admin are explicit buttons). |
| **ADMIN-06** | Not implemented | No content-management pages or endpoints exist (see §15 item 1). |
| **REQ-06** | Partial | Authenticated users who are neither owner, Admin/Volunteer, nor assigned donor receive redacted `requesterEmail`/`fullAddress`/donor info (`server/src/modules/donation-requests/requests.service.ts:44-49`) — stricter than "all creation fields". |
| **DEP-01**–**DEP-04** | Cannot verify | Live deployment was not accessed in this audit. Configs are plausible (`server/vercel.json` catch-all rewrite to `/api/index.ts`; no `client/vercel.json` — Vercel Next defaults + out-of-repo root-directory setting apply), but zero CORS/404/504, clean landing load, and reload behaviour cannot be confirmed from the repo. CORS allows a single exact `CLIENT_URL` origin (`server/src/create-app.ts:18`), and production `BETTER_AUTH_JWKS_URL`/`JWT_ISSUER` must exactly match the deployed client origin or private APIs return 401. |
| **DOC-01** | Partial | Root `README.md` includes name, purpose, live URL and features, but its package list is incomplete against `client/package.json`/`server/package.json`, and escaped HTML at `README.md:3-11` renders literally. |
| **SUB-03** | Cannot verify | Originality versus module/conceptual-session projects is an examiner judgement, not code-verifiable. |
| **CHAL-01** | Partial | All search filters are optional (an empty search returns donors) and the Home "blood groups" deep link (`?bloodGroup=…`) is ignored because the search page does not read search params. Blocked exclusion and the privacy whitelist DTO are implemented server-side. |
| **OPT-01** | Not implemented | No Framer Motion/AOS dependency; animations are CSS/Tailwind only. |
| **OPT-02** | Partial | Search results offer Print (`window.print()`); no HTML-to-PDF generation/download. |
| **OPT-03** | Partial | Daily-last-30 chart only; no weekly/monthly toggle or endpoint. |

### Notes on otherwise-implemented requirements

- **Auth/reload (`AUTH-07`, `AUTH-08`):** implemented in code — server-side session guards on private routes, per-request JWT fetch, live-DB role/status resolution (so a direct DB edit to `role: "admin"` takes effect on the next API call, `DB-02`). Actual hard-reload behaviour in production is grouped under `DEP-04` (Cannot verify).
- **Dark mode** is not a numbered assignment requirement; a light/dark/system theme toggle exists (`next-themes`), but some dashboard pages hardcode light surfaces without `dark:` variants.
- **Blocked users** are rejected for request creation on both UI and API (`REQ-03`/`SEC-02`); other endpoints (profile update, own-request lists, funding list) remain reachable by blocked users, while the request-details endpoint blocks them entirely — stricter than specified in that one case.
- **Chatbot (`CHAL-03`)** calls the Gemini REST API with a healthcare-professional disclaimer on every reply and no canned fallback (503 without a valid key); production model/key validity is unverified.
- **Tests:** 109 server tests pass (auth/RBAC, donation-request lifecycle, users, funding/Stripe, donor search, chatbot, contact, env/database config). There are no client tests, so frontend behaviour above is code-inspected, not test-verified.
