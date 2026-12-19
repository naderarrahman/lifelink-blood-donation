import { getDb, userIdOf } from "../../config/database.js";

export interface DonorHit {
  id: string; name: string; avatar: string; bloodGroup: string; district: string; upazila: string;
}

/** Whitelist mapper: only the six public DTO fields ever leave this layer. */
export function toDonorHit(d: Record<string, unknown>): DonorHit {
  return {
    id: userIdOf(d),
    name: d.name as string,
    avatar: (d.image ?? d.avatar ?? "") as string,
    bloodGroup: d.bloodGroup as string,
    district: d.district as string,
    upazila: d.upazila as string,
  };
}

/** Public donor search query: natural order, hard limit 200 (existing behavior). */
export async function searchDonors(filter: Record<string, unknown>): Promise<DonorHit[]> {
  const db = await getDb();
  const docs = await db.collection("user").find(filter, {
    projection: { name: 1, image: 1, avatar: 1, bloodGroup: 1, district: 1, upazila: 1 },
  }).limit(200).toArray();
  return docs.map((d) => toDonorHit(d));
}
