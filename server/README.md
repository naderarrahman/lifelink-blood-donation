# LifeLink Server — Backend API

The backend API for **LifeLink**, a full-stack blood donation platform connecting donors, recipients, and volunteers.

Built with Express 5, TypeScript, MongoDB, and JWT-based authentication.

## Live API

**Backend:** [https://lifelink-blood-donation-bice.vercel.app](https://lifelink-blood-donation-bice.vercel.app)

**Frontend:** [https://lifelink-blood-donation-23r8.vercel.app](https://lifelink-blood-donation-23r8.vercel.app)

**Repository:** [GitHub — LifeLink](https://github.com/naderarrahman/lifelink-blood-donation)

## Responsibilities

The backend is responsible for:

- User and profile management.
- Authentication and authorization.
- Role-based access control.
- Donation request management.
- Donor search.
- Funding and payment operations.
- Contact form processing.
- AI chatbot integration.
- Request validation and error handling.
- Database access and data serialization.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Node.js | JavaScript runtime |
| Express 5 | HTTP API framework |
| TypeScript | Static typing |
| MongoDB | Database |
| MongoDB Native Driver | Database access |
| Better Auth JWT integration | API authentication |
| JOSE | JWT verification |
| Zod | Request and domain validation |
| Stripe | Payment processing |
| dotenv | Environment configuration |
| tsx | TypeScript development execution |

## Architecture

The backend follows a modular structure that separates routing, controllers, services, repositories, configuration, and shared utilities.

```text
HTTP Request
     │
     ▼
Express Application
     │
     ▼
Route Registration
     │
     ▼
Authentication Middleware
     │
     ▼
Role and Account Status Checks
     │
     ▼
Controller
     │
     ▼
Service Layer
     │
     ▼
Repository Layer
     │
     ▼
MongoDB
```

### Architectural Layers

- **Routes:** Define API endpoints and middleware chains.
- **Middleware:** Handle authentication, authorization, and request-level controls.
- **Controllers:** Receive HTTP requests and return responses.
- **Services:** Contain business logic and validation.
- **Repositories:** Handle MongoDB operations.
- **Configuration:** Manage database connections and environment settings.
- **Shared:** Contains domain definitions, errors, and reusable utilities.

## Project Structure

```text
server/
│
├── api/
│   └── index.ts
│
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   └── env.ts
│   │
│   ├── middleware/
│   │   └── index.ts
│   │
│   ├── modules/
│   │   ├── chatbot/
│   │   │   ├── chatbot.controller.ts
│   │   │   ├── chatbot.routes.ts
│   │   │   └── chatbot.service.ts
│   │   │
│   │   ├── contact/
│   │   │   ├── contact.controller.ts
│   │   │   ├── contact.repository.ts
│   │   │   ├── contact.routes.ts
│   │   │   └── contact.service.ts
│   │   │
│   │   ├── donation-requests/
│   │   │   ├── requests.controller.ts
│   │   │   ├── requests.repository.ts
│   │   │   ├── requests.routes.ts
│   │   │   └── requests.service.ts
│   │   │
│   │   ├── donor-search/
│   │   │   ├── donor-search.controller.ts
│   │   │   ├── donor-search.repository.ts
│   │   │   ├── donor-search.routes.ts
│   │   │   └── donor-search.service.ts
│   │   │
│   │   ├── funding/
│   │   │   ├── funding.controller.ts
│   │   │   ├── funding.repository.ts
│   │   │   ├── funding.routes.ts
│   │   │   └── funding.service.ts
│   │   │
│   │   └── users/
│   │       ├── users.controller.ts
│   │       ├── users.repository.ts
│   │       ├── users.routes.ts
│   │       └── users.service.ts
│   │
│   ├── routes/
│   │   ├── funding.ts
│   │   ├── misc.ts
│   │   ├── requests.ts
│   │   └── users.ts
│   │
│   ├── shared/
│   │   ├── errors/
│   │   │   └── ApiError.ts
│   │   ├── utils/
│   │   │   ├── asyncHandler.ts
│   │   │   ├── pagination.ts
│   │   │   └── requestLogger.ts
│   │   └── domain.ts
│   │
│   ├── create-app.ts
│   ├── domain.ts
│   └── server.ts
│
├── .env.example
├── package.json
├── tsconfig.json
├── vercel.json
└── README.md
```

The structure above shows the main source files and omits generated output, dependencies, and build artifacts.

## API Modules

| Module | Responsibilities |
| --- | --- |
| Users | User profiles, user management, role and account-status updates, dashboard data. |
| Donation Requests | Create, retrieve, update, delete, claim, and manage donation requests. |
| Donor Search | Search and filter donor information. |
| Funding | Funding records and Stripe payment workflows. |
| Contact | Process contact form submissions. |
| Chatbot | Handle AI chatbot requests. |

The application also provides shared route registration for grouping API functionality.

## Authentication and Authorization

The backend integrates with the frontend's Better Auth authentication system.

JWT credentials are verified using the configured authentication public-key endpoint and JWT validation settings.

Authorization includes:

- Authenticated-user checks.
- Role-based access control.
- Active-account checks for protected operations.
- Admin-only user management.
- Self-role-change and self-account restriction safeguards.
- Ownership and assignment checks for protected donation request information.

### Supported Roles

| Role | Description |
| --- | --- |
| `donor` | Donor-related platform operations. |
| `volunteer` | Volunteer-related donation coordination operations. |
| `admin` | Administrative access and user management. |

The backend is the final authority for protected operations. Frontend role checks are only used to control the user interface.

## Prerequisites

- Node.js and npm.
- MongoDB database.
- Better Auth frontend configuration and JWT public-key endpoint.
- Stripe account and API credentials.
- Gemini API key for chatbot functionality.

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/naderarrahman/lifelink-blood-donation.git
cd lifelink-blood-donation/server
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the `server/` directory.

```env
# Application
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
MONGODB_DB_NAME=lifelink

# Better Auth JWT verification
BETTER_AUTH_JWKS_URL=http://localhost:3000/api/auth/jwks
JWT_ISSUER=http://localhost:3000
JWT_AUDIENCE=lifelink-api

# Stripe
STRIPE_SECRET_KEY=sk_test_your_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Gemini
GEMINI_API_KEY=<your-gemini-api-key>
GEMINI_MODEL=gemini-3.5-flash-lite

# Frontend and backend origins
CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:5000
```

Use the actual model identifier supported by your Gemini API configuration if it differs from the example.

For production, update the authentication issuer and JWKS URL to match the deployed frontend configuration, and configure the correct frontend origin and backend URL.

**Security requirements:**
- Never commit `.env`.
- Never expose `STRIPE_SECRET_KEY`.
- Never expose `STRIPE_WEBHOOK_SECRET`.
- Never expose MongoDB credentials or JWT-related private secrets.
- Use separate credentials for development and production.
- Configure the correct CORS origin for the frontend.

## Development

Start the development server:

```bash
npm run dev
```

The development script uses `tsx watch` to restart the server when source files change.

The default local backend URL is:

```text
http://localhost:5000
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the development server with file watching. |
| `npm run typecheck` | Runs TypeScript checks without emitting files. |
| `npm test` | Runs the backend test suite. |
| `npm run build` | Compiles TypeScript into the `dist/` directory. |
| `npm start` | Starts the compiled production server. |

## Testing

Run the complete backend test suite:

```bash
npm test
```

Run TypeScript verification:

```bash
npm run typecheck
```

Compile the production application:

```bash
npm run build
```

The test suite covers domain rules, environment configuration, database behavior, authentication middleware, user operations, donation requests, funding, donor search, chatbot, and contact functionality.

## Production Build

Build the backend:

```bash
npm run build
```

Start the compiled application:

```bash
npm start
```

The compiled entry point is:

```text
dist/server.js
```

## Deployment

The backend is deployed on Vercel:

[https://lifelink-blood-donation-bice.vercel.app](https://lifelink-blood-donation-bice.vercel.app)

The repository includes a Vercel configuration and an API entry point under `api/index.ts`.

For production deployment:

1. Set the Vercel project root directory to `server`.
2. Configure all required environment variables.
3. Set the correct MongoDB connection string and database name.
4. Configure JWT issuer, audience, and JWKS URL to match the frontend authentication setup.
5. Configure `CLIENT_URL` to the deployed frontend origin.
6. Configure Stripe credentials and webhook settings.
7. Configure the Gemini API key if chatbot functionality is enabled.
8. Deploy and verify the live API.

## Error Handling and Data Safety

The backend uses shared error handling and request utilities to keep API responses consistent.

Important protections include:

- Request validation with Zod.
- Authentication and role authorization.
- Active-account enforcement.
- Controlled database updates.
- Response serialization and field whitelisting.
- Access checks for private donation request information.
- Centralized API error handling.

## Related Documentation

- [Main Project README](../README.md)
- [Frontend Documentation](../client/README.md)
- [Project Requirements](../docs/REQUIREMENTS.md)

---

**LifeLink Server** — Secure API services for blood donation coordination.