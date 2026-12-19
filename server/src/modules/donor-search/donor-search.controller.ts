import type { Request, Response } from "express";
import { ok } from "../../middleware/index.js";
import { searchDonors } from "./donor-search.service.js";

export async function getDonorSearchResults(req: Request, res: Response) {
  const bloodGroup = String(req.query.bloodGroup ?? "");
  const district = String(req.query.district ?? "");
  const upazila = String(req.query.upazila ?? "");
  return ok(res, await searchDonors({ bloodGroup, district, upazila }));
}
