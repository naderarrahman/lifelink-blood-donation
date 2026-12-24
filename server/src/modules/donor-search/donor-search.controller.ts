import type { Request, Response } from "express";
import { ok } from "../../middleware/index.js";
import { searchDonors } from "./donor-search.service.js";

export async function getDonorSearchResults(req: Request, res: Response) {
  const bloodGroup = String(req.query.bloodGroup ?? "").trim();
  const district = String(req.query.district ?? "").trim();
  const upazila = String(req.query.upazila ?? "").trim();
  return ok(res, await searchDonors({ bloodGroup, district, upazila }));
}
