# LifeLink Client — Frontend

The frontend application for **LifeLink**, a full-stack blood donation network that connects donors, recipients, and volunteers.

Built with Next.js, React, TypeScript, and Tailwind CSS.

## Live Application

**Website:** [https://lifelink-blood-donation-23r8.vercel.app](https://lifelink-blood-donation-23r8.vercel.app)

**Backend API:** [https://lifelink-blood-donation-bice.vercel.app](https://lifelink-blood-donation-bice.vercel.app)

**Repository:** [GitHub — LifeLink](https://github.com/naderarrahman/lifelink-blood-donation)

## UI Overview

![LifeLink Blood Donation Website — UI Overview](./public/overview/overview.png)

## Features

### Public Pages
- Responsive homepage and navigation.
- Featured blood donation content.
- Public pending donation request listing.
- Donor search.
- Donation request details.
- Funding page.
- Contact form and footer.

### Authentication
- Email and password registration.
- Email and password login.
- Better Auth integration.
- Protected private routes.
- Session-aware navigation.
- Role-aware access control.

### User Dashboard
- Dashboard overview and activity summaries.
- Profile viewing and editing.
- Donation request management.
- Role-specific navigation and access.

### Role-Based Experiences

**Donor**
- Manage personal profile.
- Create and manage donation requests where permitted.
- Browse available donation requests.
- Search for blood donors.
- Access funding functionality.

**Volunteer**
- Access volunteer dashboard features.
- Browse and manage donation requests according to permissions.
- View relevant platform activity.

**Admin**
- Manage users and account status.
- Change user roles.
- Access donation request management.
- View administrative dashboard information.

### Shared Experience
- Light, Dark, and System themes.
- Responsive desktop, tablet, and mobile layouts.
- Toast notifications.
- Loading, error, and not-found states.
- AI chatbot interface.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Next.js 16.5.1 | React framework and App Router |
| React 19 | UI rendering |
| TypeScript | Static typing |
| Tailwind CSS v4 | Styling |
| shadcn/ui | UI component foundation |
| Base UI | Accessible UI primitives |
| Lucide React | Icons |
| Better Auth | Authentication |
| MongoDB Adapter | Authentication data persistence |
| next-themes | Theme management |
| Stripe | Payment integration |

## Project Structure

```text
client/
│
├── app/
│   ├── api/
│   │   ├── auth/
│   │   └── upload-avatar/
│   │
│   ├── dashboard/
│   │   ├── all-blood-donation-request/
│   │   ├── all-users/
│   │   ├── create-donation-request/
│   │   ├── my-donation-requests/
│   │   ├── profile/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── donation-requests/
│   ├── funding/
│   ├── login/
│   ├── register/
│   ├── search-donors/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── ui/
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   ├── DashboardShell.tsx
│   ├── ThemeToggle.tsx
│   ├── Chatbot.tsx
│   └── ...
│
├── lib/
│   ├── auth.ts
│   ├── server-auth.ts
│   └── ...
│
├── public/
│   └── overview/
│       └── overview.png
│
├── .env.example
├── next.config.ts
├── package.json
└── tsconfig.json
```

The structure above highlights the main application areas. Some directories contain additional nested components and utilities.

## Prerequisites

- Node.js and npm.
- A running LifeLink backend or the deployed backend API.
- MongoDB configuration for Better Auth.
- ImageBB API key for avatar uploads.
- Stripe publishable key for payment UI.

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/naderarrahman/lifelink-blood-donation.git
cd lifelink-blood-donation/client
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the `client/` directory.

```env
# MongoDB and Better Auth
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
MONGODB_DB_NAME=lifelink
BETTER_AUTH_SECRET=<your-long-random-secret>
BETTER_AUTH_URL=http://localhost:3000

# Image upload
IMGBB_API_KEY=<your-imgbb-api-key>

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key

# Backend API
SERVER_URL=http://localhost:5000
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
```

For production, configure the corresponding production values in Vercel.

**Important:**
- Never commit `.env.local`.
- Use a strong, private `BETTER_AUTH_SECRET`.
- Use the correct MongoDB URI and database name.
- Use the backend URL that matches your local or production environment.
- Only expose values prefixed with `NEXT_PUBLIC_` when they are intended for browser access.
- Never place Stripe secret keys or other private credentials in the frontend environment.

### 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server. |
| `npm run build` | Creates an optimized production build. |
| `npm run start` | Starts the production server. |
| `npm run lint` | Runs ESLint. |
| `npm run typecheck` | Runs TypeScript without emitting files. |
| `npm run format` | Formats TypeScript and TSX files with Prettier. |

## Authentication and API Integration

The frontend uses Better Auth for authentication and session management.

The application communicates with the Express backend for features such as:

- User and profile operations.
- Donation request operations.
- Donor search.
- Funding and payment workflows.
- Contact submissions.
- Chatbot requests.
- Dashboard data.

The backend validates authenticated requests and enforces role-based permissions. Frontend visibility checks are not a replacement for backend authorization.

## Theme Support

LifeLink supports three appearance modes:

- **Light**
- **Dark**
- **System**

The selected preference is persisted by the theme provider. Components should use semantic theme tokens so that both light and dark appearances remain consistent.

## Build and Verification

Run TypeScript and ESLint checks:

```bash
npm run typecheck
npm run lint
```

Create a production build:

```bash
npm run build
```

Run the production server locally:

```bash
npm run start
```

## Deployment

The frontend is deployed on Vercel:

[https://lifelink-blood-donation-23r8.vercel.app](https://lifelink-blood-donation-23r8.vercel.app)

When deploying:
1. Set the project root directory to `client`.
2. Configure the required environment variables in Vercel.
3. Set the backend URL to the deployed API origin.
4. Ensure the backend allows the frontend origin through CORS.
5. Redeploy after changing environment variables.

## Related Documentation

- [Main Project README](../README.md)
- [Backend Documentation](../server/README.md)
- [Project Requirements](../docs/REQUIREMENTS.md)

---

**LifeLink Client** — Connecting people through blood donation.