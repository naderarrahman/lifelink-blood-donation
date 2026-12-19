import { ApiError, BLOOD_GROUPS } from "../../shared/domain.js";
import * as defaultRepo from "./donor-search.repository.js";
import type { DonorHit } from "./donor-search.repository.js";

export type DonorSearchRepository = typeof defaultRepo;
export interface DonorSearchQuery { bloodGroup: string; district: string; upazila: string }

/** Exact-equality filter (no trimming/normalization); blocked users are always excluded. */
export function buildSearchFilter(q: DonorSearchQuery): Record<string, unknown> {
  const filter: Record<string, unknown> = { status: { $ne: "blocked" } };
  if (q.bloodGroup) filter.bloodGroup = q.bloodGroup;
  if (q.district) filter.district = q.district;
  if (q.upazila) filter.upazila = q.upazila;
  return filter;
}

export async function searchDonors(query: DonorSearchQuery, repo: DonorSearchRepository = defaultRepo): Promise<DonorHit[]> {
  if (query.bloodGroup && !(BLOOD_GROUPS as readonly string[]).includes(query.bloodGroup)) {
    throw new ApiError(400, "Invalid bloodGroup");
  }
  if (!query.bloodGroup && !query.district && !query.upazila) return [];
  return repo.searchDonors(buildSearchFilter(query));
}
