import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI || (process.env.NODE_ENV === "production" ? "" : "mongodb://localhost:27017/lifelink");
if (!uri) throw new Error("MONGODB_URI environment variable is required in production — see client/.env.example");
const client = new MongoClient(uri, { maxPoolSize: 5 });
const db = client.db(process.env.MONGODB_DB_NAME || "lifelink");
// Strip trailing slashes so the JWT issuer exactly matches the backend JWT_ISSUER (jose exact-match).
const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/+$/, "");
const secret = process.env.BETTER_AUTH_SECRET;
if (!secret) throw new Error("BETTER_AUTH_SECRET environment variable is required — copy client/.env.example to client/.env.local and set a long random value");

export const auth = betterAuth({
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
  plugins: [jwt({ jwt: { issuer: baseURL, audience: "lifelink-api", expirationTime: "15m" } })],
});
