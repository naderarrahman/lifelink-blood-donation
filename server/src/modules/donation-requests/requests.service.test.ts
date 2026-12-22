import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../../shared/domain.js";
import { serializeRequest } from "../../config/database.js";
import { toPublicRequest, type SerializedRequest } from "./requests.repository.js";
import type { Actor, RequestsRepository } from "./requests.service.js";
import { changeRequestStatus, claimRequest, createRequest, deleteRequest, getRequest, listRequests, updateRequest } from "./requests.service.js";

const OWNER: Actor = { userId: "owner-1", name: "Owner", email: "owner@example.com", role: "donor", status: "active" };
const OTHER: Actor = { userId: "donor-2", name: "Other Donor", email: "other@example.com", role: "donor", status: "active" };
const VOLUNTEER: Actor = { ...OTHER, userId: "vol-1", role: "volunteer" };
const ADMIN: Actor = { ...OTHER, userId: "admin-1", role: "admin" };
const BLOCKED: Actor = { ...OWNER, status: "blocked" };

const makeDoc = (over: Record<string, unknown> = {}): SerializedRequest => ({
  id: "507f1f77bcf86cd799439011", requesterId: "owner-1", requesterName: "Owner", requesterEmail: "owner@example.com",
  recipientName: "Patient", recipientDistrict: "Dhaka", recipientUpazila: "Mirpur", hospitalName: "Hospital",
  fullAddress: "Road 1", bloodGroup: "O+", donationDate: "2026-12-20", donationTime: "10:00",
  requestMessage: "Need blood urgently please", status: "pending", donor: null, ...over,
}) as unknown as SerializedRequest;

const validBody = {
  recipientName: "Patient", recipientDistrict: "Dhaka", recipientUpazila: "Mirpur", hospitalName: "Hospital",
  fullAddress: "Road 1", bloodGroup: "O+", donationDate: "2026-12-20", donationTime: "10:00", requestMessage: "Need blood urgently please",
};

function fakeRepo(over: Partial<RequestsRepository> = {}): RequestsRepository {
  return {
    toPublicRequest: (d) => toPublicRequest(d),
    findRequestById: async () => makeDoc(),
    listPublicRequests: async () => ({ items: [], total: 0 }),
    listRequests: async () => ({ items: [], total: 0 }),
    insertRequest: async (doc) => ({ ...doc, id: "new-id" }) as unknown as SerializedRequest,
    updateRequestFields: async (_id, fields) => makeDoc({ ...fields }),
    deleteRequest: async () => {},
    claimPendingRequest: async (_id, donor) => makeDoc({ status: "inprogress", donor }),
    transitionRequestStatus: async (_id, from, fields) => makeDoc({ ...fields, status: fields.status ?? from }),
    ...over,
  };
}
const isErr = (status: number, message?: string) => (e: unknown) =>
  e instanceof ApiError && e.status === status && (message === undefined || e.message === message);

test("create forces pending status, null donor and authenticated requester identity", async () => {
  let saved: unknown = null;
  const repo = fakeRepo({ insertRequest: async (doc) => { saved = doc; return { ...doc, id: "x1" } as unknown as SerializedRequest; } });
  // Client tries to smuggle privileged fields — they must not survive.
  const out = await createRequest(OWNER, { ...validBody, status: "done", donor: { id: "evil" }, requesterId: "evil", requesterEmail: "evil@x.com" }, repo);
  const s = saved as Record<string, unknown>;
  assert.equal(s.status, "pending");
  assert.equal(s.donor, null);
  assert.equal(s.requesterId, "owner-1");
  assert.equal(s.requesterEmail, "owner@example.com");
  assert.equal((out as unknown as Record<string, unknown>).status, "pending");
});

test("blocked users cannot mutate requests (create/update/delete/claim/status)", async () => {
  const repo = fakeRepo();
  await assert.rejects(createRequest(BLOCKED, validBody, repo), isErr(403));
  await assert.rejects(updateRequest(BLOCKED, "507f1f77bcf86cd799439011", { recipientName: "New Name" }, repo), isErr(403));
  await assert.rejects(deleteRequest(BLOCKED, "507f1f77bcf86cd799439011", repo), isErr(403));
  await assert.rejects(claimRequest(BLOCKED, "507f1f77bcf86cd799439011", repo), isErr(403));
  await assert.rejects(changeRequestStatus(BLOCKED, "507f1f77bcf86cd799439011", { status: "done" }, repo), isErr(403));
});

test("edit/delete permissions: owner and admin allowed, other donor and volunteer rejected", async () => {
  const repo = fakeRepo();
  const id = "507f1f77bcf86cd799439011";
  await updateRequest(OWNER, id, { recipientName: "Renamed" }, repo);
  await updateRequest(ADMIN, id, { recipientName: "Renamed" }, repo);
  await assert.rejects(updateRequest(OTHER, id, { recipientName: "Nope" }, repo), isErr(403, "You can only edit your own requests"));
  await assert.rejects(updateRequest(VOLUNTEER, id, { recipientName: "Nope" }, repo), isErr(403, "Volunteers can only update donation status"));
  await deleteRequest(ADMIN, id, repo);
  await assert.rejects(deleteRequest(OTHER, id, repo), isErr(403, "You can only delete your own requests"));
  await assert.rejects(deleteRequest(VOLUNTEER, id, repo), isErr(403, "Volunteers cannot delete requests"));
});

test("empty update is rejected; missing request is 404", async () => {
  const repo = fakeRepo();
  await assert.rejects(updateRequest(OWNER, "507f1f77bcf86cd799439011", {}, repo), isErr(400, "No fields to update"));
  const missing = fakeRepo({ findRequestById: async () => null });
  await assert.rejects(updateRequest(OWNER, "507f1f77bcf86cd799439011", { recipientName: "Xy" }, missing), isErr(404, "Donation request not found"));
});

test("claim: self-claim rejected, successful claim assigns donor, conflict when already claimed", async () => {
  const id = "507f1f77bcf86cd799439011";
  await assert.rejects(claimRequest(OWNER, id, fakeRepo()), isErr(400, "You cannot donate to your own request"));
  const claimed = await claimRequest(OTHER, id, fakeRepo()) as unknown as Record<string, any>;
  assert.equal(claimed.status, "inprogress");
  assert.deepEqual(claimed.donor, { id: "donor-2", name: "Other Donor", email: "other@example.com" });
  const taken = fakeRepo({ claimPendingRequest: async () => null });
  await assert.rejects(claimRequest(OTHER, id, taken), isErr(409, "This request is no longer available"));
});

test("M12 volunteer restrictions: cannot create or claim (403), even with valid body / another donor's pending request", async () => {
  const id = "507f1f77bcf86cd799439011";
  await assert.rejects(createRequest(VOLUNTEER, validBody, fakeRepo()), isErr(403, "Volunteers cannot create donation requests"));
  await assert.rejects(claimRequest(VOLUNTEER, id, fakeRepo()), isErr(403, "Volunteers cannot claim donation requests"));
  // Role check precedes existence handling, so a volunteer cannot probe claim targets either.
  const missing = fakeRepo({ findRequestById: async () => null });
  await assert.rejects(claimRequest(VOLUNTEER, id, missing), isErr(403, "Volunteers cannot claim donation requests"));
});

test("M12 admin retains full request management: create, claim, edit, delete, status", async () => {
  const id = "507f1f77bcf86cd799439011";
  const created = await createRequest(ADMIN, validBody, fakeRepo()) as unknown as Record<string, unknown>;
  assert.equal(created.status, "pending");
  assert.equal(created.requesterId, "admin-1");
  const claimed = await claimRequest(ADMIN, id, fakeRepo()) as unknown as Record<string, any>;
  assert.equal(claimed.status, "inprogress");
  assert.deepEqual(claimed.donor, { id: "admin-1", name: "Other Donor", email: "other@example.com" });
  const inprog = fakeRepo({ findRequestById: async () => makeDoc({ status: "inprogress", donor: { id: "donor-2" } }) });
  await changeRequestStatus(ADMIN, id, { status: "done" }, inprog);
  await changeRequestStatus(ADMIN, id, { status: "canceled" }, inprog);
});

test("M12 donor owner can delete own request; update payload cannot smuggle status/identity fields", async () => {
  const id = "507f1f77bcf86cd799439011";
  await deleteRequest(OWNER, id, fakeRepo());
  let savedFields: Record<string, unknown> | null = null;
  const capturing = fakeRepo({
    updateRequestFields: async (_id, fields) => { savedFields = fields; return makeDoc({ ...fields }); },
  });
  await updateRequest(OWNER, id, { recipientName: "Renamed Patient", status: "done", donor: { id: "evil" }, requesterId: "evil" }, capturing);
  const f = savedFields as unknown as Record<string, unknown>;
  assert.equal(f.recipientName, "Renamed Patient");
  assert.ok(!("status" in f) && !("donor" in f) && !("requesterId" in f));
  await assert.rejects(
    updateRequest(OWNER, id, { status: "done", requesterId: "evil" }, fakeRepo()),
    isErr(400, "No fields to update"));
});

test("M12 volunteer allowed transitions only: inprogress->done; inprogress->canceled and same/terminal transitions rejected", async () => {
  const id = "507f1f77bcf86cd799439011";
  const inprog = fakeRepo({ findRequestById: async () => makeDoc({ status: "inprogress", donor: { id: "donor-2" } }) });
  const done = await changeRequestStatus(VOLUNTEER, id, { status: "done" }, inprog) as unknown as Record<string, unknown>;
  assert.equal(done.status, "done");
  await assert.rejects(changeRequestStatus(VOLUNTEER, id, { status: "canceled" }, inprog), isErr(403));
  await assert.rejects(changeRequestStatus(VOLUNTEER, id, { status: "inprogress" }, inprog), isErr(403));
  const terminal = fakeRepo({ findRequestById: async () => makeDoc({ status: "done" }) });
  await assert.rejects(changeRequestStatus(VOLUNTEER, id, { status: "inprogress" }, terminal), isErr(403));
  await assert.rejects(changeRequestStatus(ADMIN, id, { status: "pending" }, terminal), isErr(403));
});

test("M12 volunteer can view/filter all requests via the all-list scope (route gates admin/volunteer)", async () => {
  const seen: Record<string, unknown>[] = [];
  const repo = fakeRepo({ listRequests: async (f) => { seen.push(f); return { items: [makeDoc()], total: 1 }; } });
  const out = await listRequests("all", VOLUNTEER.userId, { status: "inprogress" }, repo);
  assert.deepEqual(seen[0], { status: "inprogress" });
  assert.equal(out.pagination.total, 1);
  assert.equal((out.items[0] as unknown as Record<string, unknown>).id, "507f1f77bcf86cd799439011");
});

test("status transitions: volunteer/admin start records donor; donor-owner completes; invalid transitions rejected", async () => {
  const id = "507f1f77bcf86cd799439011";
  // Volunteer pending -> inprogress records the volunteer as donor.
  const started = await changeRequestStatus(VOLUNTEER, id, { status: "inprogress" }, fakeRepo()) as unknown as Record<string, any>;
  assert.equal(started.status, "inprogress");
  assert.equal(started.donor.id, "vol-1");
  // Admin pending -> canceled allowed; pending -> done rejected for everyone.
  await changeRequestStatus(ADMIN, id, { status: "canceled" }, fakeRepo());
  await assert.rejects(changeRequestStatus(ADMIN, id, { status: "done" }, fakeRepo()), isErr(403));
  await assert.rejects(changeRequestStatus(VOLUNTEER, id, { status: "done" }, fakeRepo()), isErr(403));
  await assert.rejects(changeRequestStatus(VOLUNTEER, id, { status: "canceled" }, fakeRepo()), isErr(403));
  // Requester-owner: inprogress -> done/canceled only.
  const inprog = fakeRepo({ findRequestById: async () => makeDoc({ status: "inprogress", donor: { id: "donor-2" } }) });
  await changeRequestStatus(OWNER, id, { status: "done" }, inprog);
  await changeRequestStatus(OWNER, id, { status: "canceled" }, inprog);
  await assert.rejects(changeRequestStatus(OWNER, id, { status: "inprogress" }, inprog), isErr(403));
  // Non-owner donor cannot transition via status endpoint at all.
  await assert.rejects(changeRequestStatus(OTHER, id, { status: "done" }, inprog), isErr(403));
});

test("concurrent status change conflict maps to 409", async () => {
  const repo = fakeRepo({ transitionRequestStatus: async () => null });
  await assert.rejects(
    changeRequestStatus(ADMIN, "507f1f77bcf86cd799439011", { status: "canceled" }, repo),
    isErr(409, "Request changed concurrently, please retry"));
});

test("list scopes: public pending-only, mine scoped to requester, all unscoped; status filter + pagination preserved", async () => {
  const seen: Record<string, unknown>[] = [];
  const publicArgs: [number, number][] = [];
  const repo = fakeRepo({
    listRequests: async (f) => { seen.push(f); return { items: [], total: 0 }; },
    listPublicRequests: async (skip, limit) => { publicArgs.push([skip, limit]); return { items: [], total: 0 }; },
  });
  await listRequests("public", undefined, { status: "done", page: "2", limit: "5" }, repo);
  assert.deepEqual(publicArgs[0], [5, 5]); // dedicated pending-only public query; client status ignored
  await listRequests("mine", "owner-1", { status: "inprogress" }, repo);
  assert.deepEqual(seen[0], { requesterId: "owner-1", status: "inprogress" });
  await listRequests("all", "admin-1", { status: "bogus" }, repo);
  assert.deepEqual(seen[1], {}); // invalid status silently ignored (preserved)
  const paged = await listRequests("mine", "owner-1", { page: "2", limit: "5" }, fakeRepo({ listRequests: async () => ({ items: [], total: 12 }) }));
  assert.deepEqual(paged.pagination, { page: 2, limit: 5, total: 12, pages: 3 });
});

test("public DTO contains exactly the whitelist fields, even from a sensitive document", () => {
  const dto = toPublicRequest({
    ...makeDoc(), requesterEmail: "owner@example.com", hospitalName: "Secret Hospital",
    fullAddress: "Secret Road 1", requestMessage: "private message", donor: { id: "d1", email: "d@x.com" },
    internalNote: "should-not-leak",
  } as unknown as Record<string, unknown>);
  assert.deepEqual(Object.keys(dto).sort(),
    ["bloodGroup", "donationDate", "donationTime", "id", "recipientDistrict", "recipientName", "recipientUpazila", "status"]);
  assert.equal(dto.status, "pending");
  assert.equal(dto.id, "507f1f77bcf86cd799439011");
  const json = JSON.stringify(dto);
  for (const leak of ["owner@example.com", "Secret Hospital", "Secret Road 1", "private message", "should-not-leak", "requesterId"]) {
    assert.ok(!json.includes(leak), leak);
  }
});

test("authenticated detail still returns the full request information", async () => {
  const full = makeDoc({ status: "inprogress", donor: { id: "donor-2", name: "Other Donor", email: "other@example.com" } });
  const repo = fakeRepo({ findRequestById: async () => full });
  const out = await getRequest("507f1f77bcf86cd799439011", repo) as unknown as Record<string, unknown>;
  assert.equal(out.hospitalName, "Hospital");
  assert.equal(out.fullAddress, "Road 1");
  assert.equal(out.requestMessage, "Need blood urgently please");
  assert.equal(out.requesterEmail, "owner@example.com");
  assert.deepEqual(out.donor, { id: "donor-2", name: "Other Donor", email: "other@example.com" });
});

test("Phase 3: serializeRequest whitelists known fields and strips unexpected internal DB fields", () => {
  const doc = serializeRequest({
    _id: "507f1f77bcf86cd799439011",
    requesterId: "owner-1",
    requesterName: "Owner",
    requesterEmail: "owner@example.com",
    recipientName: "Patient",
    recipientDistrict: "Dhaka",
    recipientUpazila: "Mirpur",
    hospitalName: "Hospital",
    fullAddress: "Road 1",
    bloodGroup: "O+",
    donationDate: "2026-12-20",
    donationTime: "10:00",
    requestMessage: "Need blood urgently",
    status: "inprogress",
    donor: { id: "d1", name: "Donor", email: "d@example.com", internalSecret: "leak" },
    internalNote: "admin-only-leak",
  });
  assert.equal("internalNote" in doc, false);
  assert.equal("internalSecret" in (doc.donor as Record<string, unknown>), false);
  assert.deepEqual(doc.donor, { id: "d1", name: "Donor", email: "d@example.com" });
});

test("Phase 3: getRequest privacy & blocked-account enforcement", async () => {
  const id = "507f1f77bcf86cd799439011";
  const pendingRepo = fakeRepo({ findRequestById: async () => makeDoc({ status: "pending", donor: null }) });
  const inprogRepo = fakeRepo({
    findRequestById: async () => makeDoc({ status: "inprogress", donor: { id: "donor-2", name: "Other Donor", email: "other@example.com" } }),
  });
  const thirdDonor: Actor = { userId: "donor-3", name: "Third Donor", email: "third@example.com", role: "donor", status: "active" };

  // Blocked user cannot view private details.
  await assert.rejects(getRequest(id, pendingRepo, BLOCKED), isErr(403, "Blocked users cannot perform this action"));

  // Unrelated active donor has private emails/address/donor redacted for BOTH pending and non-pending requests.
  const pendingForDonor = await getRequest(id, pendingRepo, thirdDonor) as Record<string, unknown>;
  assert.equal(pendingForDonor.hospitalName, "Hospital");
  assert.equal(pendingForDonor.requesterEmail, "");
  assert.equal(pendingForDonor.fullAddress, "");
  assert.equal(pendingForDonor.donor, null);

  const inprogForThird = await getRequest(id, inprogRepo, thirdDonor) as Record<string, unknown>;
  assert.equal(inprogForThird.requesterEmail, "");
  assert.equal(inprogForThird.fullAddress, "");
  assert.equal(inprogForThird.donor, null);

  // Owner, assigned donor, volunteer, and admin retain full details on pending and non-pending requests.
  for (const actor of [OWNER, VOLUNTEER, ADMIN]) {
    const res = await getRequest(id, pendingRepo, actor) as Record<string, unknown>;
    assert.equal(res.requesterEmail, "owner@example.com");
    assert.equal(res.fullAddress, "Road 1");
  }
  for (const actor of [OWNER, OTHER, VOLUNTEER, ADMIN]) {
    const res = await getRequest(id, inprogRepo, actor) as Record<string, unknown>;
    assert.equal(res.requesterEmail, "owner@example.com");
    assert.equal(res.fullAddress, "Road 1");
    assert.deepEqual(res.donor, { id: "donor-2", name: "Other Donor", email: "other@example.com" });
  }
});
