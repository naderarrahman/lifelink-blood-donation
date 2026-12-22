import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../../shared/domain.js";
import type { UsersRepository } from "./users.service.js";
import type { SerializedUser } from "./users.repository.js";
import * as realRepo from "./users.repository.js";
import { serializeRequest } from "../../config/database.js";
import { assertCanUpdateAdminUser, buildProfileUpdate, getRecentRequests, updateCurrentUserProfile, updateUserByAdmin } from "./users.service.js";

const dummyUser: SerializedUser = {
  id: "u1", name: "Donor", email: "d@example.com", avatar: "", image: "",
  bloodGroup: "O+", district: "Dhaka", upazila: "Mirpur", role: "donor", status: "active", createdAt: null,
};
function fakeRepo(over: Partial<UsersRepository> = {}): UsersRepository {
  return {
    getUserById: async () => dummyUser,
    updateUserById: async () => dummyUser,
    listUsers: async () => ({ users: [dummyUser], total: 1 }),
    dailyCountPipeline: (since) => realRepo.dailyCountPipeline(since),
    buildDailyLast30: (rows, now) => realRepo.buildDailyLast30(rows, now),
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

test("F11-G1: daily pipeline matches all requests since the window start, grouped by UTC date", () => {
  const since = new Date("2026-12-01T00:00:00.000Z");
  const pipeline = realRepo.dailyCountPipeline(since) as Record<string, any>[];
  assert.equal(pipeline.length, 2);
  assert.deepEqual(Object.keys(pipeline[0]), ["$match"]);
  assert.equal(pipeline[0].$match.createdAt.$gte, since);
  const group = pipeline[1].$group;
  assert.equal(group._id.$dateToString.format, "%Y-%m-%d");
  assert.equal(group._id.$dateToString.timezone, "UTC");
  assert.equal(group._id.$dateToString.date, "$createdAt");
  assert.deepEqual(group.n, { $sum: 1 });
  // No limit stage: counts are not sampled to the newest 30 documents.
  assert.ok(!pipeline.some((s) => "$limit" in s));
});

test("F11-G1: buildDailyLast30 counts more than 30 requests on a day and zero-fills the window", () => {
  const now = new Date("2026-12-30T12:00:00.000Z");
  const rows = [
    { date: "2026-12-30", count: 45 }, // >30 on one day — previously truncated by newest-30 sampling
    { date: "2026-12-01", count: 3 },
    { date: "2026-11-15", count: 99 }, // outside the 30-day window — ignored
  ];
  const days = realRepo.buildDailyLast30(rows, now);
  assert.equal(days.length, 30);
  assert.deepEqual(days[0], { date: "2026-12-01", count: 3 });
  assert.deepEqual(days[29], { date: "2026-12-30", count: 45 });
  assert.equal(days.reduce((s, d) => s + d.count, 0), 48);
  assert.ok(days.slice(1, 29).every((d) => d.count === 0));
});

test("recent requests scope: donor is limited to own, other roles see all", async () => {
  const seen: (string | undefined)[] = [];
  const repo = fakeRepo({ findRecentRequests: async (id?: string) => { seen.push(id); return []; } });
  await getRecentRequests("u1", "donor", repo);
  await getRecentRequests("u1", "admin", repo);
  await getRecentRequests("u1", "volunteer", repo);
  assert.deepEqual(seen, ["u1", undefined, undefined]);
});

test("serializeRequest strips unexpected internal fields while preserving recent request shape", () => {
  const mapped = serializeRequest({
    _id: "req-1",
    requesterId: "u1",
    requesterName: "Donor",
    requesterEmail: "d@example.com",
    recipientName: "Patient",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Mirpur",
    hospitalName: "DMCH",
    fullAddress: "Road 1",
    bloodGroup: "O+",
    donationDate: "2026-12-20",
    donationTime: "10:00",
    requestMessage: "Need blood",
    status: "pending",
    donor: null,
    internalAuditFlag: "secret",
  });
  assert.equal(mapped.id, "req-1");
  assert.equal("internalAuditFlag" in mapped, false);
  assert.equal("_id" in mapped, false);
});
