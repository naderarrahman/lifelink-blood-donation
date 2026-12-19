import { ObjectId } from "mongodb";
import { getDb, serializeRequest } from "../../config/database.js";

export interface DonorInfo { id: string; name: string; email: string }
export interface SerializedRequest {
  id: string; _id?: undefined;
  requesterId: string; requesterName: string; requesterEmail: string;
  recipientName: string; recipientDistrict: string; recipientUpazila: string;
  hospitalName: string; fullAddress: string; bloodGroup: string;
  donationDate: string; donationTime: string; requestMessage: string;
  status: string; donor: DonorInfo | null;
  createdAt?: unknown; updatedAt?: unknown;
  [key: string]: unknown;
}
export interface NewRequestDoc {
  requesterId: string; requesterName: string; requesterEmail: string;
  recipientName: string; recipientDistrict: string; recipientUpazila: string;
  hospitalName: string; fullAddress: string; bloodGroup: string;
  donationDate: string; donationTime: string; requestMessage: string;
  status: "pending"; donor: null; createdAt: Date; updatedAt: Date;
}

const oid = (id: string) => (ObjectId.isValid(id) ? new ObjectId(id) : null);
const ser = (d: Record<string, unknown>): SerializedRequest => serializeRequest(d) as unknown as SerializedRequest;

/** Public whitelist DTO — the only fields unauthenticated callers may ever see. */
export interface PublicRequestDto {
  id: string; recipientName: string; recipientDistrict: string; recipientUpazila: string;
  bloodGroup: string; donationDate: string; donationTime: string; status: string;
}
export function toPublicRequest(doc: Record<string, unknown>): PublicRequestDto {
  return {
    id: String(doc._id ?? doc.id ?? ""),
    recipientName: String(doc.recipientName ?? ""),
    recipientDistrict: String(doc.recipientDistrict ?? ""),
    recipientUpazila: String(doc.recipientUpazila ?? ""),
    bloodGroup: String(doc.bloodGroup ?? ""),
    donationDate: String(doc.donationDate ?? ""),
    donationTime: String(doc.donationTime ?? ""),
    status: String(doc.status ?? "pending"),
  };
}

export async function findRequestById(id: string): Promise<SerializedRequest | null> {
  const _id = oid(id);
  if (!_id) return null;
  const db = await getDb();
  const doc = await db.collection("donationRequests").findOne({ _id });
  return doc ? ser(doc) : null;
}

export async function listRequests(filter: Record<string, unknown>, skip: number, limit: number): Promise<{ items: SerializedRequest[]; total: number }> {
  const db = await getDb();
  const [docs, total] = await Promise.all([
    db.collection("donationRequests").find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
    db.collection("donationRequests").countDocuments(filter),
  ]);
  return { items: docs.map(ser), total };
}

/** Pending-only public listing; projection + whitelist mapper keep private fields out. */
export async function listPublicRequests(skip: number, limit: number): Promise<{ items: PublicRequestDto[]; total: number }> {
  const db = await getDb();
  const projection = {
    recipientName: 1, recipientDistrict: 1, recipientUpazila: 1, bloodGroup: 1,
    donationDate: 1, donationTime: 1, status: 1,
  };
  const [docs, total] = await Promise.all([
    db.collection("donationRequests").find({ status: "pending" }, { projection }).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
    db.collection("donationRequests").countDocuments({ status: "pending" }),
  ]);
  return { items: docs.map((d) => toPublicRequest(d)), total };
}

export async function insertRequest(doc: NewRequestDoc): Promise<SerializedRequest> {
  const db = await getDb();
  const r = await db.collection("donationRequests").insertOne(doc);
  return ser({ ...doc, _id: r.insertedId });
}

export async function updateRequestFields(id: string, fields: Record<string, unknown>): Promise<SerializedRequest | null> {
  const _id = oid(id);
  if (!_id) return null;
  const db = await getDb();
  const r = await db.collection("donationRequests").findOneAndUpdate({ _id }, { $set: fields }, { returnDocument: "after" });
  return r ? ser(r) : null;
}

export async function deleteRequest(id: string): Promise<void> {
  const _id = oid(id);
  if (!_id) return;
  const db = await getDb();
  await db.collection("donationRequests").deleteOne({ _id });
}

/** Atomic claim: only succeeds while status is still "pending". */
export async function claimPendingRequest(id: string, donor: DonorInfo): Promise<SerializedRequest | null> {
  const _id = oid(id);
  if (!_id) return null;
  const db = await getDb();
  const r = await db.collection("donationRequests").findOneAndUpdate(
    { _id, status: "pending" },
    { $set: { status: "inprogress", donor, updatedAt: new Date() } },
    { returnDocument: "after" });
  return r ? ser(r) : null;
}

/** Atomic status transition: only succeeds while status still equals the observed value. */
export async function transitionRequestStatus(id: string, fromStatus: string, fields: Record<string, unknown>): Promise<SerializedRequest | null> {
  const _id = oid(id);
  if (!_id) return null;
  const db = await getDb();
  const r = await db.collection("donationRequests").findOneAndUpdate(
    { _id, status: fromStatus }, { $set: fields }, { returnDocument: "after" });
  return r ? ser(r) : null;
}
