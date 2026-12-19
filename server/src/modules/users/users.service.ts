import type { z } from "zod";
import { ApiError, adminUserSchema, pagination, parse, profileSchema } from "../../shared/domain.js";
import { paginateMeta } from "../../shared/utils/pagination.js";
import * as defaultRepo from "./users.repository.js";

export type UsersRepository = typeof defaultRepo;
type ProfileBody = z.infer<typeof profileSchema>;
type AdminUserBody = z.infer<typeof adminUserSchema>;

/** Allowlisted profile fields -> Mongo $set document (existing semantics preserved exactly). */
export function buildProfileUpdate(body: ProfileBody): Record<string, unknown> {
  const $set: Record<string, unknown> = { updatedAt: new Date() };
  if (body.name) $set.name = body.name;
  const avatar = body.avatar ?? body.image; if (avatar) $set.image = avatar;
  if (body.bloodGroup) $set.bloodGroup = body.bloodGroup;
  if (body.district) $set.district = body.district;
  if (body.upazila) $set.upazila = body.upazila;
  return $set;
}

/** Existing admin self-protection rules. */
export function assertCanUpdateAdminUser(actorId: string, targetId: string, body: AdminUserBody): void {
  if (targetId === actorId && body.status === "blocked") throw new ApiError(400, "You cannot block yourself");
  if (targetId === actorId && body.role && body.role !== "admin") throw new ApiError(400, "You cannot demote yourself");
}

export async function getCurrentUser(userId: string, repo: UsersRepository = defaultRepo) {
  const user = await repo.getUserById(userId);
  if (!user) throw new ApiError(404, "User not found");
  return user;
}

export async function updateCurrentUserProfile(userId: string, rawBody: unknown, repo: UsersRepository = defaultRepo) {
  const body = parse(profileSchema, rawBody ?? {});
  const $set = buildProfileUpdate(body);
  // Approved behavior: a PATCH with no effective editable fields is a client error.
  if (Object.keys($set).length === 1) throw new ApiError(400, "No profile fields to update");
  const updated = await repo.updateUserById(userId, $set);
  if (!updated) throw new ApiError(404, "User not found");
  return updated;
}

export async function listUsers(query: Record<string, unknown>, repo: UsersRepository = defaultRepo) {
  const { page, limit, skip } = pagination(query);
  const status = query.status === "active" || query.status === "blocked" ? query.status : "";
  const { users, total } = await repo.listUsers(status, skip, limit);
  return { users, pagination: paginateMeta(total, page, limit) };
}

export async function updateUserByAdmin(actorId: string, targetId: string, rawBody: unknown, repo: UsersRepository = defaultRepo) {
  const body = parse(adminUserSchema, rawBody ?? {});
  assertCanUpdateAdminUser(actorId, targetId, body);
  const $set: Record<string, unknown> = { updatedAt: new Date() };
  if (body.role) $set.role = body.role;
  if (body.status) $set.status = body.status;
  const updated = await repo.updateUserById(targetId, $set);
  if (!updated) throw new ApiError(404, "User not found");
  return updated;
}

export async function getDashboardStats(repo: UsersRepository = defaultRepo) {
  return repo.getDashboardStats();
}

export async function getRecentRequests(userId: string, role: string, repo: UsersRepository = defaultRepo) {
  return role === "donor" ? repo.findRecentRequests(userId) : repo.findRecentRequests();
}
