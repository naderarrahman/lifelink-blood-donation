import { ApiError, BLOOD_GROUPS } from "../../shared/domain.js";
import * as defaultRepo from "./donor-search.repository.js";
import type { DonorHit } from "./donor-search.repository.js";

export type DonorSearchRepository = typeof defaultRepo;
export interface DonorSearchQuery { bloodGroup: string; district: string; upazila: string }

/** Exact-equality filter on trimmed values (stored profile/request values are
 *  trimmed at write by the Zod schemas); blocked users are always excluded. */
export function buildSearchFilter(q: DonorSearchQuery): Record<string, unknown> {
  const bloodGroup = q.bloodGroup.trim();
  const district = q.district.trim();
  const upazila = q.upazila.trim();
  const filter: Record<string, unknown> = { status: { $ne: "blocked" } };
  if (bloodGroup) filter.bloodGroup = bloodGroup;
  if (district) filter.district = district;
  if (upazila) filter.upazila = upazila;
  return filter;
}

export async function searchDonors(query: DonorSearchQuery, repo: DonorSearchRepository = defaultRepo): Promise<DonorHit[]> {
  const bloodGroup = query.bloodGroup.trim();
  const district = query.district.trim();
  const upazila = query.upazila.trim();
  if (bloodGroup && !(BLOOD_GROUPS as readonly string[]).includes(bloodGroup)) {
    throw new ApiError(400, "Invalid bloodGroup");
  }
  if (!bloodGroup && !district && !upazila) return [];
  return repo.searchDonors(buildSearchFilter({ bloodGroup, district, upazila }));
}
