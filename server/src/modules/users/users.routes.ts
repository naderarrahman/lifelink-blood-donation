import { Router } from "express";
import { ObjectId } from "mongodb";
import { getDb, serializeUser, userIdOf } from "../../config/database.js";
import { ApiError, BLOOD_GROUPS, adminUserSchema, pagination, parse, profileSchema } from "../../shared/domain.js";
import { paginateMeta } from "../../shared/utils/pagination.js";
import { asyncH, ok, requireActive, requireAuth, requireRole } from "../../middleware/index.js";

export const usersRouter = Router();

usersRouter.get("/users/me", requireAuth, asyncH(async (req, res) => ok(res, req.authUser)));

usersRouter.patch("/users/me/profile", requireAuth, asyncH(async (req, res) => {
  const body = parse(profileSchema, req.body ?? {});
  const db = await getDb();
  const $set: Record<string, unknown> = { updatedAt: new Date() };
  if (body.name) $set.name = body.name;
  const avatar = body.avatar ?? body.image; if (avatar) $set.image = avatar;
  if (body.bloodGroup) $set.bloodGroup = body.bloodGroup;
  if (body.district) $set.district = body.district;
  if (body.upazila) $set.upazila = body.upazila;
  const oid = ObjectId.isValid(req.userId!) ? new ObjectId(req.userId!) : null;
  const filter: any = oid ? { $or: [{ _id: oid }, { _id: req.userId }, { id: req.userId }] } : { $or: [{ _id: req.userId }, { id: req.userId }] };
  const r = await db.collection("user").findOneAndUpdate(filter, { $set }, { returnDocument: "after" });
  if (!r) throw new ApiError(404, "User not found");
  ok(res, serializeUser(r as any));
}));

usersRouter.get("/admin/users", requireAuth, requireRole("admin"), asyncH(async (req, res) => {
  const db = await getDb();
  const { page, limit, skip } = pagination(req.query as any);
  const f: Record<string, unknown> = {};
  if (req.query.status === "active" || req.query.status === "blocked") f.status = req.query.status;
  const [docs, total] = await Promise.all([
    db.collection("user").find(f).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
    db.collection("user").countDocuments(f),
  ]);
  ok(res, { users: docs.map(serializeUser), pagination: paginateMeta(total, page, limit) });
}));

usersRouter.patch("/admin/users/:id", requireAuth, requireRole("admin"), asyncH(async (req, res) => {
  const body = parse(adminUserSchema, req.body ?? {});
  const targetId = String(req.params.id);
  if (targetId === req.userId && body.status === "blocked") throw new ApiError(400, "You cannot block yourself");
  if (targetId === req.userId && body.role && body.role !== "admin") throw new ApiError(400, "You cannot demote yourself");
  const db = await getDb();
  const oid = ObjectId.isValid(targetId) ? new ObjectId(targetId) : null;
  const filter: any = oid ? { $or: [{ _id: oid }, { _id: targetId }, { id: targetId }] } : { $or: [{ _id: targetId }, { id: targetId }] };
  const $set: Record<string, unknown> = { updatedAt: new Date() };
  if (body.role) $set.role = body.role;
  if (body.status) $set.status = body.status;
  const r = await db.collection("user").findOneAndUpdate(filter, { $set }, { returnDocument: "after" });
  if (!r) throw new ApiError(404, "User not found");
  ok(res, serializeUser(r as any));
}));

usersRouter.get("/dashboard/stats", requireAuth, requireRole("admin", "volunteer"), asyncH(async (_req, res) => {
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
    days.push({ date: key, count: recent.filter((r: any) => new Date(r.createdAt).toISOString().slice(0, 10) === key).length });
  }
  const byStatus: Record<string, number> = {};
  const all = await db.collection("donationRequests").aggregate<{ _id: string; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]).toArray();
  all.forEach((s) => { byStatus[s._id] = s.n; });
  ok(res, { totalUsers, totalRequests, totalFunding: fundingAgg[0]?.total ?? 0, byStatus, dailyLast30: days });
}));

usersRouter.get("/dashboard/recent", requireAuth, requireRole("donor", "volunteer", "admin"), asyncH(async (req, res) => {
  const db = await getDb();
  const docs = req.authUser!.role === "donor"
    ? await db.collection("donationRequests").find({ requesterId: req.userId }).sort({ createdAt: -1 }).limit(3).toArray()
    : await db.collection("donationRequests").find({}).sort({ createdAt: -1 }).limit(3).toArray();
  ok(res, docs.map((d: any) => ({ ...d, id: String(d._id), _id: undefined })));
}));
