import { MongoClient, ObjectId, type Db, type Document, type Filter } from "mongodb";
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
      .then(async () => {
        const db = c.db(env.dbName);
        // Indexes are part of connection readiness: every consumer (regular server,
        // Vercel serverless entry, auth lookup, repositories) awaits them via getDb()
        // before any query can depend on them. ensureIndexes is memoized/idempotent.
        await ensureIndexes(db);
        return db;
      })
      .catch(async (e) => {
        // Reset state so the next getDb() retries instead of reusing a rejected promise.
        dbPromise = null; indexesPromise = null;
        if (client === c) client = null;
        await c.close().catch(() => {});
        throw e instanceof ApiError ? e : new ApiError(503, "Database connection failed");
      });
  }
  return dbPromise;
}
export async function closeDb() {
  dbPromise = null; indexesPromise = null;
  const c = client; client = null;
  await c?.close().catch(() => {});
}

/** Connect (once) and ensure indexes — the startup/readiness handshake for both entry points. */
export async function initDatabase(resolveDb: () => Promise<Db> = getDb): Promise<Db> {
  const db = await resolveDb();
  await ensureIndexes(db);
  return db;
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

/** Stored-id representations of a Better Auth string user id, in authentication lookup precedence order. */
function userIdCandidates(id: string): Record<string, unknown>[] {
  const o = oid(id);
  return o ? [{ _id: id }, { _id: o }, { id }] : [{ _id: id }, { id }];
}

/** Single place matching a Better Auth string user id against stored _id/id representations. */
export function userIdFilter(id: string): Filter<Document> {
  const candidates = userIdCandidates(id);
  // Atomic updates keep the established clause order (ObjectId clause first when present).
  const or = candidates.length === 3 ? [candidates[1], candidates[0], candidates[2]] : candidates;
  return { $or: or } as Filter<Document>;
}
export async function findUserById(db: Db, id: string) {
  for (const q of userIdCandidates(id)) {
    const u = await db.collection("user").findOne(q);
    if (u) return u;
  }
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
  const donor = r.donor && typeof r.donor === "object"
    ? { id: String(r.donor.id ?? ""), name: String(r.donor.name ?? ""), email: String(r.donor.email ?? "") }
    : null;
  return {
    id: String(r._id ?? r.id ?? ""),
    requesterId: String(r.requesterId ?? ""),
    requesterName: String(r.requesterName ?? ""),
    requesterEmail: String(r.requesterEmail ?? ""),
    recipientName: String(r.recipientName ?? ""),
    recipientDistrict: String(r.recipientDistrict ?? ""),
    recipientUpazila: String(r.recipientUpazila ?? ""),
    hospitalName: String(r.hospitalName ?? ""),
    fullAddress: String(r.fullAddress ?? ""),
    bloodGroup: String(r.bloodGroup ?? ""),
    donationDate: String(r.donationDate ?? ""),
    donationTime: String(r.donationTime ?? ""),
    requestMessage: String(r.requestMessage ?? ""),
    status: String(r.status ?? "pending"),
    donor,
    createdAt: r.createdAt ?? null,
    updatedAt: r.updatedAt ?? null,
  };
}
