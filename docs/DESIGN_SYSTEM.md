# LifeLink — Design System

> **Project:** LifeLink — *LifeLink Blood Donation Network* ("Connecting blood donors. Saving lives.")
> **Authoritative Spec:** [`docs/ASSIGNMENT.md`](./ASSIGNMENT.md) | [`docs/REQUIREMENTS.md`](./REQUIREMENTS.md) | [`docs/IMPLEMENTATION_TRACKER.md`](./IMPLEMENTATION_TRACKER.md)
> **Confirmed Stack Context:** Next.js (App Router), TypeScript, **shadcn/ui** (Tailwind CSS + Radix UI), Express.js (TypeScript), MongoDB Atlas.

---

## 1. Brand Identity & Visual Direction

### Brand Personality
- **Trustworthy & Clinical-Modern:** Blood donation involves urgent, life-critical coordination. The interface must feel calm, credible, and reliable rather than sensational or cluttered.
- **Warm & Welcoming:** Warm Ivory surfaces paired with Deep Burgundy accents communicate human compassion and community care.
- **Original & Recruiter-Friendly:** Clean Swiss-inspired editorial spacing, crisp typography, purposeful data density, and cohesive tokens across both public pages and the private dashboard—avoiding generic templates, neon-red gradients, or cluttered layouts (`UI-01`).

### Visual Principles
1. **Clarity Under Urgency:** Blood groups, locations (district/upazila), dates, times, and donation statuses must be scannable in under two seconds.
2. **Unified Experience:** Public pages (`/`, public requests, search, auth) and private dashboard views (`/dashboard/*`) share identical typography, button styles (`UI-05`), color tokens, and border treatments.
3. **Zero Color-Only Signaling:** Every status indicator pairs color with an explicit text label and icon/dot for accessibility.

---

## 2. Color Palette & Semantic Tokens

### 2.1 Core Brand & Neutral Palette

| Token Name | Role | HEX | Contrast Notes |
| :--- | :--- | :---: | :--- |
| **Deep Burgundy** | Primary brand, primary CTAs, active nav, key headings | `#881337` | `8.9:1` on White; `8.4:1` on Warm Ivory (WCAG AAA) |
| **Burgundy Hover** | Primary button hover / active state | `#6B0F2B` | `11.5:1` on White |
| **Warm Ivory** | Primary page canvas background | `#FAF8F5` | Warm off-white reducing glare |
| **Pure White** | Cards, modals, tables, inputs, sidebar surface | `#FFFFFF` | Elevated surface above `#FAF8F5` |
| **Muted Coral** | Soft decorative accents, highlight borders, secondary illustrations | `#E05263` | Decorative/icon/large accent use; pair with `#881337` text on `#FFF1F2` tint for normal text |
| **Rose Tint** | Soft brand tint for blood-group badges & active sidebar item fill | `#FFF1F2` | Pair with `#881337` text (`8.1:1`) |
| **Charcoal** | Primary body text, headings, table values | `#1C1917` | `16.8:1` on White; `15.9:1` on Warm Ivory |
| **Warm Slate** | Secondary text, metadata, table headers, placeholders | `#57534E` | `7.3:1` on White; `6.9:1` on Warm Ivory |
| **Muted Stone** | Subtle divider & card hairline border | `#E7E2DA` | Subtle warm separation |
| **Input Border** | Form field & interactive control border | `#D6CFC7` | Darkens to `#881337` on focus (`>= 3:1` active focus ring) |
| **Soft Canvas Alt** | Table header row, muted surface, read-only field fill | `#F4F1EC` | Distinguishes read-only fields (`email`, `requester name`) |

### 2.2 Semantic Status & Alert Palette

| Semantic State | Background HEX | Border HEX | Text / Icon HEX | Usage |
| :--- | :---: | :---: | :---: | :--- |
| **Pending** | `#FEF3C7` | `#FDE68A` | `#92400E` | `pending` donation requests |
| **In Progress** | `#E0F2FE` | `#BAE6FD` | `#075985` | `inprogress` donation requests (donor assigned) |
| **Done / Active** | `#D1FAE5` | `#A7F3D0` | `#065F46` | `done` donation requests; `active` user status |
| **Canceled** | `#F5F5F4` | `#D6D3D1` | `#44403C` | `canceled` donation requests (neutral/closed, distinct from errors) |
| **Blocked / Destructive** | `#FEE2E2` | `#FECACA` | `#991B1B` | `blocked` user status; destructive delete/block actions (`#B91C1C` solid fill with `#FFFFFF` text) |

### 2.3 shadcn/ui CSS Custom Properties (`globals.css` Reference)

Map brand HEX values to CSS variables used by `shadcn/ui`:
- `--background`: `#FAF8F5` (Warm Ivory)
- `--foreground`: `#1C1917` (Charcoal)
- `--card`: `#FFFFFF`
- `--card-foreground`: `#1C1917`
- `--popover`: `#FFFFFF`
- `--popover-foreground`: `#1C1917`
- `--primary`: `#881337` (Deep Burgundy)
- `--primary-foreground`: `#FFFFFF`
- `--secondary`: `#F4F1EC`
- `--secondary-foreground`: `#1C1917`
- `--muted`: `#F4F1EC`
- `--muted-foreground`: `#57534E`
- `--accent`: `#FFF1F2` (Rose Tint)
- `--accent-foreground`: `#881337`
- `--destructive`: `#B91C1C`
- `--destructive-foreground`: `#FFFFFF`
- `--border`: `#E7E2DA`
- `--input`: `#D6CFC7`
- `--ring`: `#881337`
- `--radius`: `0.5rem` (`8px`)
- **Chart Palette (`UI-11`, `OPT-03`):** `--chart-1: #881337`, `--chart-2: #E05263`, `--chart-3: #075985`, `--chart-4: #065F46`, `--chart-5: #D97706`.

---

## 3. Typography Scale & Font Recommendations

### Font Pairing (`next/font/google`)
- **Display & Headings:** **Manrope** (weights `600`, `700`, `800`) — modern geometric warmth suited for editorial hero headings and section titles.
- **Body, Forms, Tables & UI:** **Inter** (weights `400`, `500`, `600`, `700`) — exceptional small-size legibility and crisp `tabular-nums` alignment for dates, times, counts, and funding amounts.
- *(Single-font alternative: `Inter` across both headings and body if minimal font loading is preferred; keep heading tokens identical everywhere per `UI-02`.)*

### Type Scale

| Role | Font | Desktop Size | Mobile Size | Weight | Line Height | Tracking | Usage |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Hero Display (`H1`)** | Manrope | `3rem` (`48px`) | `2rem` (`32px`) | `700` | `1.15` | `-0.02em` | Home Banner heading |
| **Page / Section Heading (`H2`)** | Manrope | `2rem` (`32px`) | `1.5rem` (`24px`) | `700` | `1.25` | `-0.015em` | Public sections (`UI-02` consistent font, size, color `#1C1917`) |
| **Dashboard / Sub-Heading (`H3`)** | Manrope | `1.375rem` (`22px`) | `1.25rem` (`20px`) | `600` | `1.3` | `-0.01em` | Dashboard page titles, welcome header |
| **Card Title (`H4`)** | Manrope | `1.125rem` (`18px`) | `1.0625rem` (`17px`) | `600` | `1.35` | `0` | Feature cards, request cards, modal titles |
| **Body Large** | Inter | `1.125rem` (`18px`) | `1rem` (`16px`) | `400` | `1.65` | `0` | Hero subtitle, section lead paragraphs |
| **Body Default** | Inter | `1rem` (`16px`) | `0.9375rem` (`15px`) | `400` | `1.6` | `0` | General prose, request messages (`UI-03` balanced spacing) |
| **UI / Table Body** | Inter | `0.875rem` (`14px`) | `0.875rem` (`14px`) | `400`–`500` | `1.5` | `0` | Form labels, table cells, nav items |
| **Caption / Micro** | Inter | `0.75rem` (`12px`) | `0.75rem` (`12px`) | `500`–`600` | `1.4` | `0.02em` | Badges, table headers (uppercase optional), helper text |

---

## 4. Spacing, Containers, Radii, Shadows & Borders

### Spacing Scale
Built on a `4px` base grid (`4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `48px`, `64px`, `80px`):
- **Component internal padding:** `16px` (`p-4`) on compact cards/tables; `24px` (`p-6`) on standard cards, forms, and modals.
- **Grid & form field gaps:** `16px` (`gap-4`) between form inputs; `24px` (`gap-6`) between grid cards.
- **Public section vertical rhythm:** `64px` (`py-16`) on mobile/tablet; `80px`–`96px` (`lg:py-20` / `lg:py-24`) on desktop.
- **Paragraph spacing (`UI-03`):** `12px`–`16px` (`space-y-3` / `space-y-4`) between stacked paragraphs; constrain long prose blocks to `max-w-prose` (`65ch`).

### Container Widths
- **Public Pages Container:** `max-w-7xl` (`1280px`) centered with `px-4 sm:px-6 lg:px-8`.
- **Auth & Focused Form Container:** `max-w-lg` (`512px`) for Login; `max-w-2xl` (`672px`) for multi-field Registration & Create/Edit Donation Request forms.
- **Dashboard Workspace (`UI-10`):** Full-width (`w-full`) main area beside the fixed sidebar with `p-4 sm:p-6 lg:p-8` internal padding.

### Border Radius, Borders & Elevation
- **Radii:**
  - Inputs, buttons, small alerts: `8px` (`rounded-md`)
  - Cards, tables, dropdown menus, dialogs: `12px` (`rounded-xl`)
  - Badges, avatars, status pills: `9999px` (`rounded-full`)
- **Borders:** `1px solid #E7E2DA` (`border-border`) on cards, tables, sidebar, and navbar bottom edge.
- **Shadows (Restrained Warm Elevation):**
  - Default cards/tables: `shadow-xs` (`0 1px 2px rgba(28, 25, 23, 0.05)`) + `1px` border.
  - Hoverable interactive cards: `shadow-md` (`0 4px 12px rgba(28, 25, 23, 0.08)`).
  - Dropdowns, popovers, dialogs: `shadow-lg` (`0 12px 28px rgba(28, 25, 23, 0.12)`).

---

## 5. Core UI Components

### Buttons (`UI-05` Consistency Rule)
All buttons across public pages, forms, modals, and dashboard tables share the Home Page's button radius (`8px`), `font-medium` (`500`), and `40px` (`h-10`) or `44px` (`h-11` hero CTA) height:
- **Primary (`default`):** `#881337` background, `#FFFFFF` text, hover `#6B0F2B`. Used for `"Join as a donor"`, `Request`, `Donate`, `Confirm`, `Save`, `Give Fund`, `Search`, `Login`, `Register`.
- **Secondary / Outline:** `#FFFFFF` background, `1px solid #D6CFC7` border, `#1C1917` text, hover `#F4F1EC`. Used for `"Search Donors"`, `Edit`, `Cancel` modal actions, pagination controls.
- **Ghost / Icon:** Transparent background, hover `#F4F1EC`. Used for table action triggers (three-dot menu, sidebar toggle).
- **Destructive:** `#B91C1C` background, `#FFFFFF` text (or outline `#991B1B` in compact table rows). Used for confirmed `Delete` and `Block` actions.
- **Row Micro-Buttons (Tables):** Height `32px` (`h-8`), `px-2.5`, `text-xs font-medium`, keeping identical `8px` radius and color tokens.

### Inputs & Forms
- **Standard Fields:** Height `40px` (`h-10`), `#FFFFFF` background, `1px solid #D6CFC7` border, clear top `<Label>` (`14px font-medium #1C1917`), inline error message (`12px #B91C1C`).
- **Read-Only Fields:** `#F4F1EC` background, `#57534E` text, `readOnly` / `disabled` semantics with clear visual distinction (`requester name`, `requester email`, `donor name`, `donor email`, and `email` on `/dashboard/profile`).
- **Profile Edit State (`DONOR-02`):**
  - Default view: All inputs locked (styled cleanly without harsh grey-out), top-right `Edit` button.
  - Edit mode: Editable inputs (`name`, `avatar`, `blood group`, `district`, `upazila`) transition to `#FFFFFF` editable state; `email` remains visibly locked (`#F4F1EC` + lock/read-only cue); top button switches to `Save` (+ optional `Cancel`).
- **Selectors:** `blood group` (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`), `district`, and `upazila` (cascading options driven by selected district from `bangladesh-geocode`).

### Cards (`UI-04`, `UI-07`)
- Every card in a multi-column grid uses `h-full flex flex-col justify-between bg-card border border-border rounded-xl`.
- Card media containers enforce uniform aspect ratio (e.g., `aspect-[16/10]` or `aspect-square` for avatars) with `object-cover` so all images render at equal dimensions (`UI-04`).

### Tables
- Wrapped in `w-full overflow-x-auto rounded-xl border border-border bg-card`.
- Header row: `#F4F1EC` background, `#57534E` text, `12px–13px font-semibold`, `whitespace-nowrap`.
- Body rows: `min-h-[56px]`, `#FFFFFF` background, `hover:bg-[#FAF8F5]`, `1px solid #E7E2DA` row dividers, `tabular-nums` for dates, times, and amounts.
- Pagination footer (`CHAL-02`, `ADMIN-02`, `ADMIN-05`): Page indicator (`Page X of Y`) + `Previous` / `Next` / page number buttons aligned cleanly beneath the table.

### Dialogs / Modals
- Built with shadcn `Dialog` / `AlertDialog`:
  - **Donate Modal (`REQ-07`):** Header `"Confirm Blood Donation"`, read-only `donor name` and `donor email` inputs, primary `Confirm` button + secondary `Cancel` button.
  - **Delete Confirmation Modal (`REQ-05`):** Clear warning copy naming the recipient/request, secondary `Cancel` button, destructive `Delete` confirmation button.

### Dropdowns
- **Navbar Avatar Dropdown (`PUB-01`):** Triggered by circular `Avatar` (`36px`/`40px`), displays user name/role header, `Dashboard` link, separator, and `Logout` action.
- **All Users Row Menu (`ADMIN-04`):** Three-dot icon button (`MoreVertical`/`MoreHorizontal`) opening contextual actions based on current `status` and `role`: `Block` (if `active`), `Unblock` (if `blocked`), `Make Volunteer` (if `donor`), `Make Admin` (if `donor` or `volunteer`).

---

## 6. Public Navbar, Homepage Sections & Footer

### Public Navbar (`UI-06`, `PUB-01`)
- Sticky top bar (`h-16` / `64px`), `#FFFFFF/95` with `backdrop-blur` and `1px solid #E7E2DA` bottom border.
- **Brand Mark:** Custom LifeLink blood-drop + link SVG mark paired with `LifeLink` wordmark (`Manrope 700`, `#881337`), identical size/style wherever public navbar appears (`UI-06`).
- **Navigation States:**
  - *Logged Out:* `Donation Requests`, `Login` (primary or outline button).
  - *Logged In:* `Donation Requests`, `Funding`, and `User Avatar` dropdown (`Dashboard`, `Logout`).
- **Mobile (`< 768px`):** Brand mark on left, `Menu` button opening a clean shadcn `Sheet` drawer containing the exact state-appropriate links.

### Homepage (`/`) Sections
1. **Hero Banner (`PUB-02`):** Split or centered asymmetric layout on `#FAF8F5` with subtle `#FFF1F2` radial wash; `H1` heading, concise tagline/mission copy, `"Join as a donor"` (Primary `#881337` -> Register) and `"Search Donors"` (Secondary Outline -> Search), plus clean domain visual/trust indicators.
2. **Featured Section (`PUB-03`):** 3-column desktop grid of equal-height/equal-width cards (`UI-07`) with uniform visual/icon/image framing (`UI-04`) highlighting core platform capabilities (e.g., Donor Discovery, Urgent Request Tracking, Verified Community Support).
3. **Contact Us Section (`PUB-04`):** Two-column desktop layout: left column with visible support contact number and availability note; right column with clean white card containing the Contact Us form.
4. **Footer (`PUB-05`, `UI-08`):** `#1C1917` (Charcoal) or `#FAF8F5` bordered footer with LifeLink brand summary, useful route links (`Home`, `Donation Requests`, `Search Donors`, `Login` / `Register`), and social links using the **new X logo** (strictly no old Twitter bird).

---

## 7. Dashboard Shell & Layout Architecture

### Sidebar & Responsive Navigation (`UI-10`)
- **No Top Navbar on Desktop:** All `/dashboard/*` routes use a full-height left sidebar (`260px` wide on `lg+`, `#FFFFFF` surface, `1px solid #E7E2DA` right border) and a full-width scrollable main workspace (`#FAF8F5`).
- **Sidebar Structure:**
  1. Top brand header (`LifeLink` mark matching `UI-06` identity).
  2. **User Profile Section (`UI-10`):** User avatar, name, role badge (`Donor` / `Volunteer` / `Admin`), and status badge (`Active` / `Blocked`).
  3. **Role-Scoped Navigation Links:**
     - *All Roles:* `Dashboard` (`/dashboard`), `Profile` (`/dashboard/profile`), `Create Donation Request` (`/dashboard/create-donation-request` — disabled/notice if `blocked`).
     - *Donor:* `My Donation Requests` (`/dashboard/my-donation-requests`).
     - *Volunteer:* `All Blood Donation Requests` (`/dashboard/all-blood-donation-request`).
     - *Admin:* `All Users` (`/dashboard/all-users`), `All Blood Donation Requests` (`/dashboard/all-blood-donation-request`).
  4. Bottom utility links: `Home` (`/`), `Funding` (or public links), `Logout`.
- **Mobile & Tablet (`< 1024px`):** Sidebar collapses into a slide-over shadcn `Sheet` triggered by a compact sidebar toggle bar (`h-14`) showing the current dashboard page title and menu button.

### Dashboard Page Layouts
- **Donor Home (`/dashboard`):** Welcome header (`Welcome back, {name}`) + conditional `"Recent Donation Requests"` card/table (max 3 rows; **completely omitted** if user has 0 requests) + `"View my all request"` button below.
- **Admin & Volunteer Home (`/dashboard`):** Welcome header + 3-column equal-height stat cards (`Total Users (Donors)`, `Total Funding`, `Total Blood Donation Requests`) each with icon badge, large `tabular-nums` count, and title + Charts & Graphs panel (`UI-11`; optional daily/weekly/monthly toggle `OPT-03`).
- **Table Management Pages (`/dashboard/my-donation-requests`, `/dashboard/all-users`, `/dashboard/all-blood-donation-request`):** Page header + status filter bar (segmented tabs/pills or `Select`) + full-width table card + pagination footer.

---

## 8. Responsive Breakpoints

| Breakpoint | Width | Layout Rules |
| :--- | :--- | :--- |
| **Mobile (Base)** | `< 768px` (`< md`) | Single-column grids (`grid-cols-1`), stacked hero CTAs, hamburger `Sheet` nav for public & dashboard sidebar, horizontal-scroll tables (`overflow-x-auto`), full-width modals (`w-[calc(100%-2rem)]`). |
| **Tablet** | `768px`–`1023px` (`md` to `< lg`) | 2-column grids (`md:grid-cols-2`), collapsed dashboard sidebar drawer (`Sheet`), 2-column form pairs (`district` + `upazila`, `date` + `time`). |
| **Desktop** | `>= 1024px` (`lg`, `xl: 1280px`) | Persistent `260px` dashboard sidebar (`lg:flex`), 3-column grids (`lg:grid-cols-3`) for featured cards, stat cards, and public requests, inline public navbar links. |

---

## 9. Accessibility, Contrast, Focus & Keyboard Interaction

- **Contrast:** All body and UI text meets WCAG 2.1 AA (`>= 4.5:1`); large headings and borders/icons meet `>= 3:1`. Never place `#E05263` (Muted Coral) text on `#FFFFFF` or `#FAF8F5`.
- **Focus States:** Every interactive element uses `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#881337] focus-visible:ring-offset-2`.
- **Keyboard Navigation:**
  - Full `Tab` / `Shift+Tab` traversal in logical DOM order.
  - `Enter` / `Space` activates buttons and dropdowns; `Esc` closes `Dialog`, `AlertDialog`, `DropdownMenu`, and mobile `Sheet` drawers, returning focus to the trigger (provided by Radix UI / `shadcn/ui`).
  - Arrow keys navigate `Select` options and `DropdownMenu` items.
- **Semantics & Touch Targets:** Minimum `44x44px` interactive tap targets on mobile; `<label htmlFor>` bound to every input; `aria-label` on icon-only buttons (three-dot menu, sidebar toggle, X social link); respect `prefers-reduced-motion: reduce` for any animations (`OPT-01`).

---

## 10. shadcn/ui Component Usage & Reusable Rules

### Component Mapping
| LifeLink UI Need | `shadcn/ui` Primitive | Notes |
| :--- | :--- | :--- |
| Primary / Secondary / Row actions | `Button` | Custom `primary` (`#881337`) & `destructive` (`#B91C1C`) variants |
| Text / Date / Time / File inputs | `Input`, `Textarea`, `Label` | Standardized `h-10` and `readOnly` styling |
| Blood Group, District, Upazila, Status Filter | `Select` | Cascading district -> upazila reset logic |
| Feature, Request, Stat, & Form containers | `Card` | `h-full flex flex-col` for grid uniformity (`UI-07`) |
| Dashboard & Funding data tables | `Table` | Wrapped in bordered responsive scroll container |
| Blood groups, Statuses, Roles | `Badge` | Centralized variant map (`BloodGroupBadge`, `StatusBadge`) |
| Donate modal & Delete confirmation | `Dialog`, `AlertDialog` | Accessible focus trapping & backdrop |
| Navbar user menu & All-Users actions | `DropdownMenu`, `Avatar` | Three-dot row trigger (`ADMIN-04`) |
| Mobile public & dashboard drawers | `Sheet`, `Separator` | Slides from left (dashboard) or right (public nav) |
| Loading placeholders & status filters | `Skeleton`, `Tabs` | Prevents layout shift during async fetches |

### Reusability Rules
1. **Single Token Source:** Never hardcode ad-hoc hex colors in page files; reference semantic Tailwind/CSS tokens (`bg-primary`, `text-muted-foreground`, `border-border`).
2. **Shared Status & Blood Group Components:** Centralize `StatusBadge` (`pending`, `inprogress`, `done`, `canceled`), `UserStatusBadge` (`active`, `blocked`), `RoleBadge`, and `BloodGroupBadge` so public pages and dashboards render identically.
3. **Icons:** Standardize on `lucide-react` (bundled with shadcn/ui) for UI icons, plus an explicit custom inline SVG for the **X** brand mark (`UI-08`).

---

## 11. Blood Donation Specific UI Patterns

### 11.1 Blood Group Badges (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`)
- **Shape & Typography:** Pill or compact rounded badge (`px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide tabular-nums`).
- **Styling:** Rose Tint `#FFF1F2` fill, `1px solid #FECDD3` border, Deep Burgundy `#881337` text, paired with a small blood-drop glyph (`Droplet` icon) on request cards for rapid visual scanning.

### 11.2 Donation Status Indicators (`pending`, `inprogress`, `done`, `canceled`)
- **Always Indicator + Label:** Compact pill with an `8px` status dot + status label (`Pending`, `In Progress`, `Done`, `Canceled`) using the exact semantic tokens from Section 2.2.
- **Conditional Row Pattern (`DONOR-05`, `ADMIN-05`):**
  - When `pending`: Show status badge; hide donor info and hide `Done`/`Cancel` buttons.
  - When `inprogress`: Show status badge + `Donor Info` (`name`, `email`) + inline `Done` (`#065F46` outline/soft green) and `Cancel` (`#991B1B` outline/soft red) action buttons.
  - When `done` or `canceled`: Show status badge; **hide** `Done` and `Cancel` buttons.

### 11.3 Location & Request Card Pattern
- **Location Formatting:** Always render `recipient location` as `{upazila}, {district}` (or `{district} — {upazila}`) with a `MapPin` icon; full `hospital name` and `full address line` appear on the private Request Details page (`REQ-06`).
- **Date & Time:** Displayed with `Calendar` and `Clock` icons in `tabular-nums`.

### 11.4 AI Blood Donation Chatbot Pattern (`CHAL-03`)
- **Medical Disclaimer Banner:** Persistent, high-visibility callout inside the chatbot header/footer (`#FEF3C7` or `#F4F1EC` info strip) clarifying that responses cover general blood donation education (eligibility, preparation, process, aftercare) and users must consult a healthcare professional for personal medical advice.
- **Quick-Prompt Chips:** Pre-seeded starter chips (*"Am I eligible to donate?"*, *"How do I prepare?"*, *"What happens after donating?"*) styled with `#FFF1F2` / `#881337` tokens.

---

## 12. Unresolved Design & Technical Decisions (Pending)

The following items remain open in [`docs/ASSIGNMENT.md`](./ASSIGNMENT.md) / [`docs/PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md) and are not invented here:
- **Charting Library (`UI-11`, `OPT-03`):** Recharts (via shadcn/ui Charts) vs Chart.js — *Pending*.
- **Optional Animation Library (`OPT-01`):** Framer Motion vs AOS — *Pending*.
- **Optional PDF Export Library (`OPT-02`):** HTML-to-PDF implementation choice for Search results — *Pending*.
- **AI Chatbot Placement (`CHAL-03`):** Floating global drawer/widget vs dedicated page route — *Pending*.
- **Exact Standalone Route Paths:** Public donation requests, request details, edit donation request, funding, search, login, and register URLs — *Needs Clarification*.
- **Content Management UI (`ADMIN-06`):** Scope and UI screens are undefined in `ASSIGNMENT.md` — *Needs Clarification*.
