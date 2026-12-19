import { getDb } from "../../config/database.js";

export interface FundingListItem {
  id: string; userName: string; userEmail: string; amount: number; currency: string; date: unknown; transactionId: string;
}
export interface FundingUpsertData {
  transactionId: string; userId: string; userName: string; userEmail: string; amount: number;
}

export async function listPaidFundings(): Promise<FundingListItem[]> {
  const db = await getDb();
  const docs = await db.collection("fundings").find({ status: "paid" }).sort({ date: -1 }).limit(200).toArray();
  return docs.map((d) => ({
    id: String(d._id), userName: String(d.userName ?? ""), userEmail: String(d.userEmail ?? ""),
    amount: Number(d.amount ?? 0), currency: String(d.currency ?? ""), date: d.date, transactionId: String(d.transactionId ?? ""),
  }));
}

/** Idempotent insert keyed by transactionId (Checkout Session ID); first writer wins. */
export async function upsertFunding(data: FundingUpsertData): Promise<void> {
  const db = await getDb();
  await db.collection("fundings").updateOne(
    { transactionId: data.transactionId },
    { $setOnInsert: { ...data, currency: "usd", provider: "stripe", status: "paid", date: new Date(), createdAt: new Date() } },
    { upsert: true });
}
