import { Router } from "express";
import { ObjectId } from "mongodb";
import { getDb, serializeRequest } from "../../config/database.js";
import { ApiError, REQUEST_STATUSES, canTransition, createRequestSchema, pagination, parse, statusSchema, updateRequestSchema } from "../../shared/domain.js";
import { paginateMeta } from "../../shared/utils/pagination.js";
import { asyncH, ok, requireActive, requireAuth, requireRole } from "../../middleware/index.js";

export const requestsRouter = Router();
const ser = (d: any) => serializeRequest(d);
async function load(db: any, id: string) {
  if (!ObjectId.isValid(id)) throw new ApiError(404, "Donation request not found");
  const doc = await db.collection("donationRequests").findOne({ _id: new ObjectId(id) });
  if (!doc) throw new ApiError(404, "Donation request not found");
  return doc;
}
const listHandler = (scope: "public" | "mine" | "all") => asyncH(async (req, res) => {
  const db = await getDb();
  const { page, limit, skip } = pagination(req.query as any);
  const f: Record<string, unknown> = {};
  if (scope === "public") f.status = "pending";
  else if (scope === "mine") f.requesterId = req.userId;
  const st = String(req.query.status ?? "");
  if (scope !== "public" && st && (REQUEST_STATUSES as readonly string[]).includes(st)) f.status = st;
  const [docs, total] = await Promise.all([
    db.collection("donationRequests").find(f).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
    db.collection("donationRequests").countDocuments(f),
  ]);
  ok(res, { items: docs.map(ser), pagination: paginateMeta(total, page, limit) });
});

requestsRouter.get("/donation-requests/public", listHandler("public"));
requestsRouter.get("/dashboard/my-requests", requireAuth, listHandler("mine"));
requestsRouter.get("/dashboard/all-requests", requireAuth, requireRole("admin", "volunteer"), listHandler("all"));

requestsRouter.get("/donation-requests/:id", requireAuth, asyncH(async (req, res) => {
  const db = await getDb(); ok(res, ser(await load(db, String(req.params.id))));
}));

requestsRouter.post("/donation-requests", requireAuth, requireActive, asyncH(async (req, res) => {
  const body = parse(createRequestSchema, req.body ?? {});
  const db = await getDb();
  const now = new Date();
  const doc = {
    requesterId: req.userId, requesterName: req.authUser!.name, requesterEmail: req.authUser!.email,
    ...body, status: "pending", donor: null, createdAt: now, updatedAt: now,
  };
  const r = await db.collection("donationRequests").insertOne(doc as any);
  ok(res, ser({ ...doc, _id: r.insertedId }), 201);
}));

requestsRouter.patch("/donation-requests/:id", requireAuth, requireActive, asyncH(async (req, res) => {
  const db = await getDb(); const doc = await load(db, String(req.params.id));
  const isAdmin = req.authUser!.role === "admin";
  if (req.authUser!.role === "volunteer") throw new ApiError(403, "Volunteers can only update donation status");
  if (!isAdmin && doc.requesterId !== req.userId) throw new ApiError(403, "You can only edit your own requests");
  const body = parse(updateRequestSchema, req.body ?? {});
  if (!Object.keys(body).length) throw new ApiError(400, "No fields to update");
  const r = await db.collection("donationRequests").findOneAndUpdate(
    { _id: doc._id }, { $set: { ...body, updatedAt: new Date() } }, { returnDocument: "after" });
  ok(res, ser(r));
}));

requestsRouter.delete("/donation-requests/:id", requireAuth, requireActive, asyncH(async (req, res) => {
  const db = await getDb(); const doc = await load(db, String(req.params.id));
  const isAdmin = req.authUser!.role === "admin";
  if (req.authUser!.role === "volunteer") throw new ApiError(403, "Volunteers cannot delete requests");
  if (!isAdmin && doc.requesterId !== req.userId) throw new ApiError(403, "You can only delete your own requests");
  await db.collection("donationRequests").deleteOne({ _id: doc._id });
  ok(res, { deleted: true });
}));

/** Atomic claim: pending -> inprogress with donor info, race-safe. */
requestsRouter.post("/donation-requests/:id/claim", requireAuth, requireActive, asyncH(async (req, res) => {
  const db = await getDb(); const doc = await load(db, String(req.params.id));
  if (doc.requesterId === req.userId) throw new ApiError(400, "You cannot donate to your own request");
  const donor = { id: req.userId, name: req.authUser!.name, email: req.authUser!.email };
  const r = await db.collection("donationRequests").findOneAndUpdate(
    { _id: doc._id, status: "pending" },
    { $set: { status: "inprogress", donor, updatedAt: new Date() } },
    { returnDocument: "after" });
  if (!r) throw new ApiError(409, "This request is no longer available");
  ok(res, ser(r));
}));

requestsRouter.patch("/donation-requests/:id/status", requireAuth, requireActive, asyncH(async (req, res) => {
  const { status } = parse(statusSchema, req.body ?? {});
  const db = await getDb(); const doc = await load(db, String(req.params.id));
  const isOwner = doc.requesterId === req.userId;
  if (!canTransition(req.authUser!.role, isOwner, doc.status, status)) throw new ApiError(403, `Transition ${doc.status} -> ${status} is not allowed for your role`);
  const $set: Record<string, unknown> = { status, updatedAt: new Date() };
  // volunteer/admin pending->inprogress without a donor records the actor as donor
  if (status === "inprogress" && (req.authUser!.role === "admin" || req.authUser!.role === "volunteer") && !doc.donor) {
    $set.donor = { id: req.userId, name: req.authUser!.name, email: req.authUser!.email };
  }
  const r = await db.collection("donationRequests").findOneAndUpdate(
    { _id: doc._id, status: doc.status }, { $set }, { returnDocument: "after" });
  if (!r) throw new ApiError(409, "Request changed concurrently, please retry");
  ok(res, ser(r));
}));
