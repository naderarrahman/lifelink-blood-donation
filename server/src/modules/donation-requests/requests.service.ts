import type { z } from "zod";
import { ApiError, REQUEST_STATUSES, canTransition, createRequestSchema, pagination, parse, statusSchema, updateRequestSchema } from "../../shared/domain.js";
import { paginateMeta } from "../../shared/utils/pagination.js";
import * as defaultRepo from "./requests.repository.js";
import type { DonorInfo, SerializedRequest } from "./requests.repository.js";

export type RequestsRepository = typeof defaultRepo;
export interface Actor { userId: string; name: string; email: string; role: string; status: string }
export type ListScope = "public" | "mine" | "all";
type CreateBody = z.infer<typeof createRequestSchema>;

function assertActive(actor: Actor): void {
  if (actor.status === "blocked") throw new ApiError(403, "Blocked users cannot perform this action");
}
async function loadOr404(id: string, repo: RequestsRepository): Promise<SerializedRequest> {
  const doc = await repo.findRequestById(id);
  if (!doc) throw new ApiError(404, "Donation request not found");
  return doc;
}
const donorOf = (actor: Actor): DonorInfo => ({ id: actor.userId, name: actor.name, email: actor.email });

export async function listRequests(scope: ListScope, userId: string | undefined, query: Record<string, unknown>, repo: RequestsRepository = defaultRepo) {
  const { page, limit, skip } = pagination(query);
  if (scope === "public") {
    const { items, total } = await repo.listPublicRequests(skip, limit);
    return { items, pagination: paginateMeta(total, page, limit) };
  }
  const filter: Record<string, unknown> = {};
  if (scope === "mine") filter.requesterId = userId;
  const st = String(query.status ?? "");
  if (st && (REQUEST_STATUSES as readonly string[]).includes(st)) filter.status = st;
  const { items, total } = await repo.listRequests(filter, skip, limit);
  return { items, pagination: paginateMeta(total, page, limit) };
}

export async function getRequest(id: string, repo: RequestsRepository = defaultRepo, actor?: Actor) {
  if (actor) assertActive(actor);
  const doc = await loadOr404(id, repo);
  if (!actor) return doc;
  const isPrivileged = actor.role === "admin" || actor.role === "volunteer";
  const isOwner = doc.requesterId === actor.userId;
  const isAssignedDonor = doc.donor?.id === actor.userId;
  if (!isPrivileged && !isOwner && !isAssignedDonor) {
    return {
      ...doc,
      requesterEmail: "",
      fullAddress: "",
      donor: null,
    };
  }
  return doc;
}

export async function createRequest(actor: Actor, rawBody: unknown, repo: RequestsRepository = defaultRepo) {
  assertActive(actor);
  // VOL-03: volunteers may not create requests; only donors (own) and admins.
  if (actor.role !== "donor" && actor.role !== "admin") {
    throw new ApiError(403, actor.role === "volunteer" ? "Volunteers cannot create donation requests" : "Forbidden");
  }
  const body: CreateBody = parse(createRequestSchema, rawBody ?? {});
  const now = new Date();
  return repo.insertRequest({
    requesterId: actor.userId, requesterName: actor.name, requesterEmail: actor.email,
    ...body, status: "pending", donor: null, createdAt: now, updatedAt: now,
  });
}

export async function updateRequest(actor: Actor, id: string, rawBody: unknown, repo: RequestsRepository = defaultRepo) {
  assertActive(actor);
  const doc = await loadOr404(id, repo);
  if (actor.role === "volunteer") throw new ApiError(403, "Volunteers can only update donation status");
  if (actor.role !== "admin" && doc.requesterId !== actor.userId) throw new ApiError(403, "You can only edit your own requests");
  const body = parse(updateRequestSchema, rawBody ?? {});
  if (!Object.keys(body).length) throw new ApiError(400, "No fields to update");
  const updated = await repo.updateRequestFields(id, { ...body, updatedAt: new Date() });
  if (!updated) throw new ApiError(404, "Donation request not found");
  return updated;
}

export async function deleteRequest(actor: Actor, id: string, repo: RequestsRepository = defaultRepo) {
  assertActive(actor);
  const doc = await loadOr404(id, repo);
  if (actor.role === "volunteer") throw new ApiError(403, "Volunteers cannot delete requests");
  if (actor.role !== "admin" && doc.requesterId !== actor.userId) throw new ApiError(403, "You can only delete your own requests");
  await repo.deleteRequest(id);
  return { deleted: true };
}

export async function claimRequest(actor: Actor, id: string, repo: RequestsRepository = defaultRepo) {
  assertActive(actor);
  // VOL-03/DONOR-08: Donate/claim is a donor action; volunteers cannot claim/respond.
  if (actor.role !== "donor" && actor.role !== "admin") {
    throw new ApiError(403, actor.role === "volunteer" ? "Volunteers cannot claim donation requests" : "Forbidden");
  }
  const doc = await loadOr404(id, repo);
  if (doc.requesterId === actor.userId) throw new ApiError(400, "You cannot donate to your own request");
  const claimed = await repo.claimPendingRequest(id, donorOf(actor));
  if (!claimed) throw new ApiError(409, "This request is no longer available");
  return claimed;
}

export async function changeRequestStatus(actor: Actor, id: string, rawBody: unknown, repo: RequestsRepository = defaultRepo) {
  assertActive(actor);
  const { status } = parse(statusSchema, rawBody ?? {});
  const doc = await loadOr404(id, repo);
  const isOwner = doc.requesterId === actor.userId;
  if (!canTransition(actor.role, isOwner, doc.status, status)) {
    throw new ApiError(403, `Transition ${doc.status} -> ${status} is not allowed for your role`);
  }
  const fields: Record<string, unknown> = { status, updatedAt: new Date() };
  if (status === "inprogress" && (actor.role === "admin" || actor.role === "volunteer") && !doc.donor) {
    fields.donor = donorOf(actor);
  }
  const updated = await repo.transitionRequestStatus(id, doc.status, fields);
  if (!updated) throw new ApiError(409, "Request changed concurrently, please retry");
  return updated;
}
