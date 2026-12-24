import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient, type Db } from "mongodb";

function createAuthInstance() {
  const uri =
    process.env.MONGODB_URI ||
    (process.env.NODE_ENV === "production" ? "" : "mongodb://localhost:27017/lifelink");
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is required in production — see client/.env.example");
  }
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error(
      "BETTER_AUTH_SECRET environment variable is required — copy client/.env.example to client/.env.local and set a long random value",
    );
  }
  // Timeouts aligned with the backend client (server/src/config/database.ts)
  // so a hung Atlas selection fails within the serverless budget instead of
  // surfacing as a spurious "logged out" from a swallowed lookup error.
  const client = new MongoClient(uri, {
    maxPoolSize: 5,
    minPoolSize: 0,
    maxIdleTimeMS: 60_000,
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
  });
  const db = client.db(process.env.MONGODB_DB_NAME || "lifelink");
  // Strip trailing slashes so the JWT issuer exactly matches the backend JWT_ISSUER (jose exact-match).
  const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/+$/, "");

  const auth = betterAuth({
    baseURL,
    secret,
    database: mongodbAdapter(db, { client }),
    emailAndPassword: { enabled: true },
    user: {
      additionalFields: {
        bloodGroup: { type: "string", required: false, input: true },
        district: { type: "string", required: false, input: true },
        upazila: { type: "string", required: false, input: true },
        role: { type: "string", required: false, defaultValue: "donor", input: false },
        status: { type: "string", required: false, defaultValue: "active", input: false },
      },
    },
    // nextCookies() must stay last: it propagates cookies set by auth
    // endpoints/getSession into the Next.js cookie store and skips session
    // refresh writes during RSC renders (installed better-auth/next-js).
    plugins: [
      jwt({ jwt: { issuer: baseURL, audience: "lifelink-api", expirationTime: "15m" } }),
      nextCookies(),
    ],
  });

  return { client, db, auth };
}

type AuthRuntime = ReturnType<typeof createAuthInstance>;

const globalForAuth = globalThis as typeof globalThis & {
  __lifelinkAuthRuntime?: AuthRuntime;
};

function getRuntime(): AuthRuntime {
  if (!globalForAuth.__lifelinkAuthRuntime) {
    globalForAuth.__lifelinkAuthRuntime = createAuthInstance();
  }
  return globalForAuth.__lifelinkAuthRuntime;
}

export function getAuth(): AuthRuntime["auth"] {
  return getRuntime().auth;
}

export function getAuthDb(): Db {
  return getRuntime().db;
}
