import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../../shared/domain.js";
import { toDonorHit, type DonorHit } from "./donor-search.repository.js";
import { buildSearchFilter, searchDonors, type DonorSearchRepository } from "./donor-search.service.js";

const HIT: DonorHit = { id: "u1", name: "Donor One", avatar: "https://img.example.com/a.png", bloodGroup: "O+", district: "Dhaka", upazila: "Mirpur" };
function fakeRepo() {
  const calls: Record<string, unknown>[] = [];
  const repo: DonorSearchRepository = {
    toDonorHit,
    searchDonors: async (filter) => { calls.push(filter); return [HIT]; },
  };
  return { repo, calls };
}

test("all-empty query returns [] without calling the repository", async () => {
  const { repo, calls } = fakeRepo();
  assert.deepEqual(await searchDonors({ bloodGroup: "", district: "", upazila: "" }, repo), []);
  assert.equal(calls.length, 0);
});

test("invalid blood group returns the exact existing 400 error without a repository call", async () => {
  const { repo, calls } = fakeRepo();
  await assert.rejects(searchDonors({ bloodGroup: "Z+", district: "", upazila: "" }, repo),
    (e: unknown) => e instanceof ApiError && e.status === 400 && e.message === "Invalid bloodGroup");
  assert.equal(calls.length, 0);
});

test("filter composition: singles, pairs, all three — values preserved verbatim", async () => {
  const { repo, calls } = fakeRepo();
  await searchDonors({ bloodGroup: "O+", district: "", upazila: "" }, repo);
  await searchDonors({ bloodGroup: "", district: "Dhaka", upazila: "" }, repo);
  await searchDonors({ bloodGroup: "", district: "", upazila: "Mirpur" }, repo);
  await searchDonors({ bloodGroup: "A-", district: "Chattogram", upazila: "" }, repo);
  await searchDonors({ bloodGroup: "", district: "Dhaka", upazila: "Mirpur" }, repo);
  await searchDonors({ bloodGroup: "B+", district: "Dhaka", upazila: "Mirpur" }, repo);
  assert.deepEqual(calls, [
    { status: { $ne: "blocked" }, bloodGroup: "O+" },
    { status: { $ne: "blocked" }, district: "Dhaka" },
    { status: { $ne: "blocked" }, upazila: "Mirpur" },
    { status: { $ne: "blocked" }, bloodGroup: "A-", district: "Chattogram" },
    { status: { $ne: "blocked" }, district: "Dhaka", upazila: "Mirpur" },
    { status: { $ne: "blocked" }, bloodGroup: "B+", district: "Dhaka", upazila: "Mirpur" },
  ]);
});

test("search values are trimmed (whitespace-only becomes an omitted filter); case is preserved", async () => {
  assert.deepEqual(
    buildSearchFilter({ bloodGroup: " O+ ", district: " dhaka ", upazila: " MIRPUR " }),
    { status: { $ne: "blocked" }, bloodGroup: "O+", district: "dhaka", upazila: "MIRPUR" });
  assert.deepEqual(
    buildSearchFilter({ bloodGroup: "", district: "  ", upazila: "" }),
    { status: { $ne: "blocked" } });
});

test("blocked exclusion is always present in the built filter", () => {
  for (const q of [
    { bloodGroup: "O+", district: "", upazila: "" },
    { bloodGroup: "", district: "Dhaka", upazila: "" },
    { bloodGroup: "", district: "", upazila: "Mirpur" },
  ]) assert.deepEqual(buildSearchFilter(q).status, { $ne: "blocked" });
});

test("DTO mapping: exactly the six public fields; email/role/status/credentials excluded", () => {
  const dto = toDonorHit({
    _id: "u1", name: "Donor One", image: "https://img.example.com/a.png", avatar: "https://img.example.com/old.png",
    bloodGroup: "O+", district: "Dhaka", upazila: "Mirpur",
    email: "private@example.com", role: "admin", status: "active", password: "hash", sessionToken: "secret",
  });
  assert.deepEqual(dto, HIT);
  assert.deepEqual(Object.keys(dto).sort(), ["avatar", "bloodGroup", "district", "id", "name", "upazila"]);
  const json = JSON.stringify(dto);
  for (const leak of ["private@example.com", "admin", "hash", "secret"]) assert.ok(!json.includes(leak), leak);
});

test("avatar precedence: image, then avatar, then empty string", () => {
  const base = { _id: "u1", name: "N", bloodGroup: "A+", district: "Dhaka", upazila: "Mirpur" };
  assert.equal(toDonorHit({ ...base, image: "img-url", avatar: "av-url" }).avatar, "img-url");
  assert.equal(toDonorHit({ ...base, avatar: "av-url" }).avatar, "av-url");
  assert.equal(toDonorHit(base).avatar, "");
});

test("search returns repository hits unchanged (limit/order stay inside the repository query)", async () => {
  const { repo, calls } = fakeRepo();
  assert.deepEqual(await searchDonors({ bloodGroup: "", district: "Dhaka", upazila: "" }, repo), [HIT]);
  assert.equal(calls.length, 1);
});
