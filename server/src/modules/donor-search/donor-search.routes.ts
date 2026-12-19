import { Router } from "express";
import { getDb, userIdOf } from "../../config/database.js";
import { ApiError, BLOOD_GROUPS } from "../../shared/domain.js";
import { asyncH, ok } from "../../middleware/index.js";

export const donorSearchRouter = Router();

/** Public donor search — active users only, no sensitive fields. */
donorSearchRouter.get("/donors/search", asyncH(async (req, res) => {
  const bloodGroup = String(req.query.bloodGroup ?? "");
  const district = String(req.query.district ?? "");
  const upazila = String(req.query.upazila ?? "");
  if (bloodGroup && !(BLOOD_GROUPS as readonly string[]).includes(bloodGroup)) throw new ApiError(400, "Invalid bloodGroup");
  if (!bloodGroup && !district && !upazila) return ok(res, []);
  const db = await getDb();
  const filter: Record<string, unknown> = { status: { $ne: "blocked" } };
  if (bloodGroup) filter.bloodGroup = bloodGroup;
  if (district) filter.district = district;
  if (upazila) filter.upazila = upazila;
  const docs = await db.collection("user").find(filter, { projection: { name: 1, email: 0, image: 1, avatar: 1, bloodGroup: 1, district: 1, upazila: 1, role: 1, status: 1 } }).limit(200).toArray();
  ok(res, docs.map((d: any) => ({ id: userIdOf(d), name: d.name, avatar: d.image ?? d.avatar ?? "", bloodGroup: d.bloodGroup, district: d.district, upazila: d.upazila })));
}));
