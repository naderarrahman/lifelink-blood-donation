import { findUserById, getDb, serializeUser, userIdFilter } from "../../config/database.js";

export type SerializedUser = ReturnType<typeof serializeUser>;
export interface DashboardStatsData {
  totalUsers: number; totalRequests: number; totalFunding: number;
  byStatus: Record<string, number>; dailyLast30: { date: string; count: number }[];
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

/** Aggregation counting ALL requests since `since`, grouped by UTC calendar date (no newest-N sampling). */
export function dailyCountPipeline(since: Date): Record<string, unknown>[] {
  return [
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } }, n: { $sum: 1 } } },
  ];
}

/** Zero-filled last-30-days series (UTC) from grouped daily counts; response contract unchanged. */
export function buildDailyLast30(rows: { date: string; count: number }[], now: Date = new Date()): { date: string; count: number }[] {
  const byDate = new Map(rows.map((r) => [r.date, r.count]));
  const days: { date: string; count: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const key = new Date(now.getTime() - i * 864e5).toISOString().slice(0, 10);
    days.push({ date: key, count: byDate.get(key) ?? 0 });
  }
  return days;
}

export async function getDashboardStats(now: Date = new Date()): Promise<DashboardStatsData> {
  const db = await getDb();
  const since = new Date(now.getTime() - 29 * 864e5);
  since.setUTCHours(0, 0, 0, 0);
  const [totalUsers, totalRequests, fundingAgg, dailyAgg] = await Promise.all([
    db.collection("user").countDocuments({}),
    db.collection("donationRequests").countDocuments({}),
    db.collection("fundings").aggregate<{ total: number }>([{ $match: { status: "paid" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]).toArray(),
    db.collection("donationRequests").aggregate<{ _id: string; n: number }>(dailyCountPipeline(since)).toArray(),
  ]);
  const days = buildDailyLast30(dailyAgg.map((r) => ({ date: r._id, count: r.n })), now);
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
