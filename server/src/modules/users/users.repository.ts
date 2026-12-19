import { ObjectId, type Filter, type Document } from "mongodb";
import { findUserById, getDb, serializeUser } from "../../config/database.js";

export type SerializedUser = ReturnType<typeof serializeUser>;
export interface DashboardStatsData {
  totalUsers: number; totalRequests: number; totalFunding: number;
  byStatus: Record<string, number>; dailyLast30: { date: string; count: number }[];
}

/** Single place matching a Better Auth string user id against stored _id/id representations. */
export function userIdFilter(id: string): Filter<Document> {
  if (ObjectId.isValid(id)) {
    const oid = new ObjectId(id);
    return { $or: [{ _id: oid }, { _id: id }, { id }] } as Filter<Document>;
  }
  return { $or: [{ _id: id }, { id }] } as Filter<Document>;
}

export async function getUserById(id: string): Promise<SerializedUser | null> {
  const db = await getDb();
  const raw = await findUserById(db, id);
  return raw ? serializeUser(raw) : null;
}

export async function updateUserById(id: string, fields: Record<string, unknown>): Promise<SerializedUser | null> {
  const db = await getDb();
  const r = await db.collection("user").findOneAndUpdate(
    userIdFilter(id), { $set: fields }, { returnDocument: "after" });
  return r ? serializeUser(r) : null;
}

export async function listUsers(status: string, skip: number, limit: number): Promise<{ users: SerializedUser[]; total: number }> {
  const db = await getDb();
  const f: Record<string, unknown> = {};
  if (status === "active" || status === "blocked") f.status = status;
  const [docs, total] = await Promise.all([
    db.collection("user").find(f).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
    db.collection("user").countDocuments(f),
  ]);
  return { users: docs.map(serializeUser), total };
}

export async function getDashboardStats(): Promise<DashboardStatsData> {
  const db = await getDb();
  const [totalUsers, totalRequests, fundingAgg, recent] = await Promise.all([
    db.collection("user").countDocuments({}),
    db.collection("donationRequests").countDocuments({}),
    db.collection("fundings").aggregate<{ total: number }>([{ $match: { status: "paid" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]).toArray(),
    db.collection("donationRequests").find({}).sort({ createdAt: -1 }).limit(30).toArray(),
  ]);
  const days: { date: string; count: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5); const key = d.toISOString().slice(0, 10);
    days.push({ date: key, count: recent.filter((r) => new Date(r.createdAt as Date).toISOString().slice(0, 10) === key).length });
  }
  const byStatus: Record<string, number> = {};
  const all = await db.collection("donationRequests").aggregate<{ _id: string; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]).toArray();
  all.forEach((s) => { byStatus[s._id] = s.n; });
  return { totalUsers, totalRequests, totalFunding: fundingAgg[0]?.total ?? 0, byStatus, dailyLast30: days };
}

/** Recent donation requests; when requesterId is given, only that donor's (max 3). */
export async function findRecentRequests(requesterId?: string): Promise<Record<string, unknown>[]> {
  const db = await getDb();
  const filter = requesterId ? { requesterId } : {};
  const docs = await db.collection("donationRequests").find(filter).sort({ createdAt: -1 }).limit(3).toArray();
  return docs.map((d) => ({ ...d, id: String(d._id), _id: undefined }));
}
