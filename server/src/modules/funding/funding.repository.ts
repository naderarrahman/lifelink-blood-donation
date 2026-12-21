import { getDb } from "../../config/database.js";

/** Public list DTO — deliberately excludes payer email (F09-01/S2); internal records keep it. */
export interface FundingListItem {
  id: string; userName: string; amount: number; currency: string; date: unknown; transactionId: string;
}
export interface FundingListResult {
  items: FundingListItem[];
  /** Accurate server-side sum over ALL paid records (not just the returned page). */
  total: number;
}
export interface FundingUpsertData {
  transactionId: string; userId: string; userName: string; userEmail: string; amount: number;
}

export function toFundingListItem(d: Record<string, unknown>): FundingListItem {
  return {
    id: String(d._id), userName: String(d.userName ?? ""),
    amount: Number(d.amount ?? 0), currency: String(d.currency ?? ""), date: d.date, transactionId: String(d.transactionId ?? ""),
  };
}

export async function listPaidFundings(): Promise<FundingListResult> {
  const db = await getDb();
  const col = db.collection("fundings");
  const [docs, agg] = await Promise.all([
    col.find({ status: "paid" }).sort({ date: -1 }).limit(200).toArray(),
    // Same paid-only aggregation as dashboard stats (users.repository getDashboardStats).
    col.aggregate<{ total: number }>([{ $match: { status: "paid" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]).toArray(),
  ]);
  return { items: docs.map(toFundingListItem), total: agg[0]?.total ?? 0 };
}

/** Idempotent insert keyed by transactionId (Checkout Session ID); first writer wins. */
export async function upsertFunding(data: FundingUpsertData): Promise<void> {
  const db = await getDb();
  await db.collection("fundings").updateOne(
    { transactionId: data.transactionId },
    { $setOnInsert: { ...data, currency: "usd", provider: "stripe", status: "paid", date: new Date(), createdAt: new Date() } },
    { upsert: true });
}
