import { MongoClient, ObjectId, type Db } from "mongodb";
import { env } from "./env.js";
import { ApiError } from "../shared/domain.js";

let client: MongoClient | null = null;
let dbPromise: Promise<Db> | null = null;
let indexesPromise: Promise<void> | null = null;

export function getDb(): Promise<Db> {
  if (!env.mongoUri) return Promise.reject(new ApiError(503, "Database is not configured (MONGODB_URI missing)"));
  if (!dbPromise) {
    const c = new MongoClient(env.mongoUri, {
      maxPoolSize: 10, minPoolSize: 0, maxIdleTimeMS: 60_000,
      serverSelectionTimeoutMS: 8000, connectTimeoutMS: 8000,
    });
    client = c;
    dbPromise = c.connect()
      .then(() => c.db(env.dbName))
      .catch(async () => {
        // Reset state so the next getDb() retries instead of reusing a rejected promise.
        dbPromise = null; indexesPromise = null;
        if (client === c) client = null;
        await c.close().catch(() => {});
        throw new ApiError(503, "Database connection failed");
      });
  }
  return dbPromise;
}
export async function closeDb() {
  dbPromise = null; indexesPromise = null;
  const c = client; client = null;
  await c?.close().catch(() => {});
}

/** Idempotent + memoized: concurrent/repeat calls share one run; failures may be retried. */
export function ensureIndexes(db: Db): Promise<void> {
  indexesPromise ??= Promise.all([
    db.collection("donationRequests").createIndex({ requesterId: 1, createdAt: -1 }),
    db.collection("donationRequests").createIndex({ status: 1, createdAt: -1 }),
    db.collection("fundings").createIndex({ transactionId: 1 }, { unique: true }),
    db.collection("fundings").createIndex({ date: -1 }),
    db.collection("contactMessages").createIndex({ createdAt: -1 }),
    db.collection("user").createIndex({ email: 1 }),
  ]).then(() => {}).catch((e) => {
    indexesPromise = null;
    console.error("[indexes] setup failed:", e instanceof Error ? e.name : "unknown error");
    throw new ApiError(503, "Database index setup failed");
  });
  return indexesPromise;
}

const oid = (s: string) => (ObjectId.isValid(s) ? new ObjectId(s) : null);
export async function findUserById(db: Db, id: string) {
  const o = oid(id);
  const queries: Record<string, unknown>[] = [{ _id: id }, { id }];
  if (o) queries.splice(1, 0, { _id: o });
  for (const q of queries) { const u = await db.collection("user").findOne(q); if (u) return u; }
  return null;
}
export const userIdOf = (u: Record<string, any>) => String(u._id ?? u.id ?? "");
export function serializeUser(u: Record<string, any>) {
  return {
    id: userIdOf(u), name: u.name ?? "", email: u.email ?? "",
    avatar: u.image ?? u.avatar ?? "", image: u.image ?? u.avatar ?? "",
    bloodGroup: u.bloodGroup ?? "", district: u.district ?? "", upazila: u.upazila ?? "",
    role: u.role ?? "donor", status: u.status ?? "active",
    createdAt: u.createdAt ?? null,
  };
}
export function serializeRequest(r: Record<string, any>) {
  return { ...r, id: String(r._id), _id: undefined, createdAt: r.createdAt, updatedAt: r.updatedAt };
}
