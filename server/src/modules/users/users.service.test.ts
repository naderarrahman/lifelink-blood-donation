import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../../shared/domain.js";
import type { UsersRepository } from "./users.service.js";
import type { SerializedUser } from "./users.repository.js";
import { assertCanUpdateAdminUser, buildProfileUpdate, getRecentRequests, updateCurrentUserProfile, updateUserByAdmin } from "./users.service.js";
import { userIdFilter } from "./users.repository.js";

const dummyUser: SerializedUser = {
  id: "u1", name: "Donor", email: "d@example.com", avatar: "", image: "",
  bloodGroup: "O+", district: "Dhaka", upazila: "Mirpur", role: "donor", status: "active", createdAt: null,
};
function fakeRepo(over: Partial<UsersRepository> = {}): UsersRepository {
  return {
    userIdFilter,
    getUserById: async () => dummyUser,
    updateUserById: async () => dummyUser,
    listUsers: async () => ({ users: [dummyUser], total: 1 }),
    getDashboardStats: async () => ({ totalUsers: 1, totalRequests: 0, totalFunding: 0, byStatus: {}, dailyLast30: [] }),
    findRecentRequests: async () => [],
    ...over,
  };
}

test("buildProfileUpdate allowlists fields; avatar wins over image; empty body only stamps updatedAt", () => {
  const s = buildProfileUpdate({ name: "New Name", avatar: "https://img.example.com/a.png", image: "https://img.example.com/b.png", bloodGroup: "A+", district: "Dhaka" });
  assert.equal(s.name, "New Name");
  assert.equal(s.image, "https://img.example.com/a.png");
  assert.equal(s.bloodGroup, "A+");
  assert.ok(s.updatedAt instanceof Date);
  assert.deepEqual(Object.keys(buildProfileUpdate({})), ["updatedAt"]);
  assert.deepEqual(Object.keys(buildProfileUpdate({ image: "https://img.example.com/b.png" })).sort(), ["image", "updatedAt"]);
});

test("profile update rejects privileged fields before reaching the repository", async () => {
  let called = false;
  const repo = fakeRepo({ updateUserById: async () => { called = true; return dummyUser; } });
  await assert.rejects(updateCurrentUserProfile("u1", { role: "admin" }, repo), (e: unknown) => e instanceof ApiError && e.status === 400);
  await assert.rejects(updateCurrentUserProfile("u1", { status: "blocked" }, repo), /Validation failed/);
  assert.equal(called, false);
});

test("profile update passes only allowlisted $set to repository and 404s when user vanishes", async () => {
  let seen: Record<string, unknown> | null = null;
  const repo = fakeRepo({ updateUserById: async (_id, fields) => { seen = fields; return dummyUser; } });
  const out = await updateCurrentUserProfile("u1", { name: "Renamed", bloodGroup: "B-" }, repo);
  assert.equal(out.id, "u1");
  assert.equal(seen!.name, "Renamed");
  assert.ok(!("role" in seen!) && !("status" in seen!) && !("email" in seen!));
  const missing = fakeRepo({ updateUserById: async () => null });
  await assert.rejects(updateCurrentUserProfile("gone", { name: "Xy" }, missing), (e: unknown) => e instanceof ApiError && e.status === 404);
});

test("empty profile PATCH is rejected with 400 before reaching the repository", async () => {
  let called = false;
  const repo = fakeRepo({ updateUserById: async () => { called = true; return dummyUser; } });
  await assert.rejects(updateCurrentUserProfile("u1", {}, repo),
    (e: unknown) => e instanceof ApiError && e.status === 400 && e.message === "No profile fields to update");
  await assert.rejects(updateCurrentUserProfile("u1", undefined, repo), /No profile fields to update/);
  assert.equal(called, false);
});

test("payloads with only unsupported or privileged fields are rejected", async () => {
  const repo = fakeRepo();
  for (const body of [{ role: "admin" }, { status: "blocked" }, { email: "a@b.com" }, { unknownField: "x" }]) {
    await assert.rejects(updateCurrentUserProfile("u1", body, repo),
      (e: unknown) => e instanceof ApiError && e.status === 400 && e.message === "Validation failed");
  }
});

test("avatar/image URLs must be http(s); http and https are accepted", async () => {
  const seen: Record<string, unknown>[] = [];
  const repo = fakeRepo({ updateUserById: async (_id, fields) => { seen.push(fields); return dummyUser; } });
  await updateCurrentUserProfile("u1", { avatar: "http://img.example.com/a.png" }, repo);
  await updateCurrentUserProfile("u1", { image: "https://img.example.com/b.png" }, repo);
  assert.equal(seen[0].image, "http://img.example.com/a.png");
  assert.equal(seen[1].image, "https://img.example.com/b.png");
  for (const bad of ["ftp://img.example.com/a.png", "ws://img.example.com/a.png", "data:image/png;base64,xx", "not-a-url"]) {
    await assert.rejects(updateCurrentUserProfile("u1", { avatar: bad }, repo),
      (e: unknown) => e instanceof ApiError && e.status === 400);
    await assert.rejects(updateCurrentUserProfile("u1", { image: bad }, repo),
      (e: unknown) => e instanceof ApiError && e.status === 400);
  }
  assert.equal(seen.length, 2); // rejected payloads never reached the repository
});

test("blocked users may still update their own profile (preserved behavior)", async () => {
  const blocked = { ...dummyUser, status: "blocked" };
  const repo = fakeRepo({ updateUserById: async () => blocked });
  const out = await updateCurrentUserProfile("u1", { name: "Still Me" }, repo);
  assert.equal(out.status, "blocked");
});

test("admin self-guards preserved", async () => {
  assert.throws(() => assertCanUpdateAdminUser("u1", "u1", { status: "blocked" }), /You cannot block yourself/);
  assert.throws(() => assertCanUpdateAdminUser("u1", "u1", { role: "donor" }), /You cannot demote yourself/);
  assertCanUpdateAdminUser("u1", "u1", { role: "admin" });
  assertCanUpdateAdminUser("u1", "u2", { status: "blocked", role: "volunteer" });
  let called = false;
  const repo = fakeRepo({ updateUserById: async () => { called = true; return dummyUser; } });
  await assert.rejects(updateUserByAdmin("u1", "u1", { status: "blocked" }, repo), /block yourself/);
  assert.equal(called, false);
});

test("recent requests scope: donor is limited to own, other roles see all", async () => {
  const seen: (string | undefined)[] = [];
  const repo = fakeRepo({ findRecentRequests: async (id?: string) => { seen.push(id); return []; } });
  await getRecentRequests("u1", "donor", repo);
  await getRecentRequests("u1", "admin", repo);
  await getRecentRequests("u1", "volunteer", repo);
  assert.deepEqual(seen, ["u1", undefined, undefined]);
});

test("userIdFilter matches ObjectId-shaped and plain string ids", () => {
  const f1 = userIdFilter("507f1f77bcf86cd799439011") as { $or: Record<string, unknown>[] };
  assert.equal(f1.$or.length, 3);
  const f2 = userIdFilter("betterauth-id-1") as { $or: Record<string, unknown>[] };
  assert.equal(f2.$or.length, 2);
  assert.deepEqual(f2.$or, [{ _id: "betterauth-id-1" }, { id: "betterauth-id-1" }]);
});
