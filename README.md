# LifeLink — Blood Donation Network

\<p align="center">
&#x20; \<strong>Connecting blood donors with people in need, one donation at a time.\</strong>
\</p>

\<p align="center">
&#x20; \<a href="[https://lifelink-blood-donation-23r8.vercel.app](https://lifelink-blood-donation-23r8.vercel.app)">Live Website\</a> ·
&#x20; \<a href="[https://lifelink-blood-donation-bice.vercel.app](https://lifelink-blood-donation-bice.vercel.app)">Backend API\</a> ·
&#x20; \<a href="[https://github.com/naderarrahman/lifelink-blood-donation](https://github.com/naderarrahman/lifelink-blood-donation)">GitHub Repository\</a>
\</p>

---

## Overview

**LifeLink** is a full-stack blood donation platform designed to connect blood donors, people requesting blood, and volunteers through a centralized network.

Users can register as donors, discover available donors, create and manage blood donation requests, contribute funds, and access role-specific dashboards. Administrators can manage users and oversee platform activities.

The platform focuses on making blood donation coordination more accessible, organized, and secure.

## Live Demo

| Service    | URL                                                                 |
| ---------- | ------------------------------------------------------------------- |
| Frontend   | [LifeLink Website](https://lifelink-blood-donation-23r8.vercel.app) |
| Backend    | [LifeLink API](https://lifelink-blood-donation-bice.vercel.app)     |
| Repository | [GitHub](https://github.com/naderarrahman/lifelink-blood-donation)  |

## Key Features

### Authentication and User Management

- Email and password registration and login.
- Better Auth authentication with MongoDB integration.
- Role-based access for Donors, Volunteers, and Admins.
- Protected routes and server-side authorization.
- User profile management and avatar upload.
- Admin user management, including role and account-status controls.

### Blood Donation Requests

- Create and manage blood donation requests.
- Browse pending donation requests.
- View individual request details.
- Update request information and donation status.
- Donation request assignment and claim workflows.
- Role-based request management.

### Donor Discovery

- Search for donors by blood group and location.
- Bangladesh district and upazila-based location selection.
- Donor profile information for donation coordination.

### Funding

- Stripe-powered funding workflow.
- View funding contributions.
- Funding records and payment verification.

### Dashboards

- Role-specific Donor, Volunteer, and Admin dashboards.
- Donation activity and platform statistics.
- User and request management tools.
- Dashboard charts and visual summaries.

### Additional Features

- AI-powered chatbot integration.
- Contact form.
- Accessible toast notifications.
- Light, Dark, and System theme modes.
- Responsive layouts for desktop, tablet, and mobile.
- Application loading, error, and not-found states.

## Technology Stack

| Area           | Technologies                       |
| -------------- | ---------------------------------- |
| Frontend       | Next.js 16, React 19, TypeScript   |
| Styling        | Tailwind CSS v4, shadcn/ui         |
| UI Utilities   | Base UI, Lucide React, next-themes |
| Authentication | Better Auth, MongoDB Adapter, JWT  |
| Backend        | Node.js, Express 5, TypeScript     |
| Database       | MongoDB                            |
| Validation     | Zod                                |
| Payments       | Stripe                             |
| AI             | Gemini API                         |
| Image Hosting  | ImageBB                            |
| Deployment     | Vercel                             |

## Application Architecture

LifeLink uses a separate frontend and backend architecture.

```text
                 ┌──────────────────────────┐
                 │       Web Browser        │
                 └────────────┬─────────────┘
                              │
                              ▼
                 ┌──────────────────────────┐
                 │       Next.js Client     │
                 │                          │
                 │  Pages and Components    │
                 │  Better Auth             │
                 │  Theme and UI State      │
                 └────────────┬─────────────┘
                              │
                       Authenticated API
                           Requests
                              │
                              ▼
                 ┌──────────────────────────┐
                 │      Express API         │
                 │                          │
                 │  Authentication          │
                 │  Authorization           │
                 │  Validation              │
                 │  Business Logic          │
                 │  API Modules             │
                 └────────────┬─────────────┘
                              │
                              ▼
                 ┌──────────────────────────┐
                 │        MongoDB           │
                 │                          │
                 │ Users, Requests, Funding │
                 │ and Application Data     │
                 └──────────────────────────┘
```

External integrations include Stripe for payment processing, ImageBB for image hosting, and Gemini for chatbot functionality.

## User Roles

| Role      | Main Responsibilities                                                                            |
| --------- | ------------------------------------------------------------------------------------------------ |
| Donor     | Manage profile, discover donation requests, respond to requests, and contribute funding.         |
| Volunteer | Access assigned volunteer features, manage donation requests, and support donation coordination. |
| Admin     | Manage users, roles, account status, donation requests, and platform activities.                 |

Access to protected pages and API operations is controlled by authentication, role authorization, and account status.

## Repository Structure

```text
lifelink-blood-donation/
│
├── client/                 # Next.js frontend application
│   ├── app/                # App Router pages and layouts
│   ├── components/         # Shared UI and application components
│   ├── lib/                # Client utilities and authentication
│   ├── public/             # Static assets
│   └── README.md           # Frontend documentation
│
├── server/                 # Express backend application
│   ├── api/                # Vercel API entry point
│   ├── src/
│   │   ├── config/         # Environment and database configuration
│   │   ├── middleware/     # Authentication and authorization
│   │   ├── modules/        # Feature modules
│   │   ├── routes/         # API route registration
│   │   └── shared/         # Shared domain, errors and utilities
│   └── README.md           # Backend documentation
│
├── docs/                   # Project documentation
├── .agents/                # Project agent resources
└── README.md               # Project overview
```

## Getting Started

### Prerequisites

- Node.js (a current supported LTS release is recommended).
- npm.
- MongoDB database.
- Stripe account and API credentials for payment functionality.
- ImageBB API key for avatar uploads.
- Gemini API key for chatbot functionality.

### 1. Clone the Repository

```bash
git clone https://github.com/naderarrahman/lifelink-blood-donation.git
cd lifelink-blood-donation
```

### 2. Configure the Frontend

```bash
cd client
npm install
```

Create a `.env.local` file using the variable names documented in [`client/README.md`](./client/README.md).

Start the frontend development server:

```bash
npm run dev
```

Frontend runs at `http://localhost:3000` by default.

### 3. Configure the Backend

Open another terminal:

```bash
cd server
npm install
```

Create a `.env` file using the variable names documented in [`server/README.md`](./server/README.md).

Start the backend development server:

```bash
npm run dev
```

The backend uses port `5000` by default in the documented local setup.

## Documentation

| Documentation                                  | Description                                                            |
| ---------------------------------------------- | ---------------------------------------------------------------------- |
| [Frontend README](./client/README.md)          | Frontend installation, routes, components, configuration, and scripts. |
| [Backend README](./server/README.md)           | Backend setup, API architecture, modules, configuration, and testing.  |
| [Project Requirements](./docs/REQUIREMENTS.md) | Project requirements and acceptance criteria.                          |

## Development Commands

### Frontend

Run these commands from the `client/` directory.

```bash
npm run dev
npm run typecheck
npm run lint
npm run build
npm run start
```

### Backend

Run these commands from the `server/` directory.

```bash
npm run dev
npm run typecheck
npm test
npm run build
npm start
```

## Security

- Secrets and credentials are configured through environment variables.
- Environment files containing real credentials must not be committed.
- Backend API routes use authentication and role-based authorization.
- Request payloads are validated before processing.
- Sensitive user and donation-request information is protected by access-control rules.
- Payment verification is handled through the backend payment workflow.

Never publish MongoDB credentials, authentication secrets, Stripe secret keys, webhook secrets, or third-party API keys.

## Deployment

The frontend and backend are deployed separately on Vercel.

- Frontend: [LifeLink Frontend](https://lifelink-blood-donation-23r8.vercel.app)
- Backend: [LifeLink Backend](https://lifelink-blood-donation-bice.vercel.app)

Configure the required environment variables in the deployment platform before deploying. Keep frontend and backend origins consistent with the authentication, API, and CORS configuration.

## Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make focused changes.
4. Run the relevant checks.
5. Open a pull request describing the changes.

## License

This project currently uses the license declared in the respective package configuration. Contact the repository owner before redistributing it as a separately licensed product.

---

\<p align="center">   Built to make blood donation coordination easier.   \<br />   \<strong>LifeLink — Every Connection Can Save a Life.\</strong> \</p>
