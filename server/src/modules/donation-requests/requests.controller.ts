import type { Request, Response } from "express";
import { ok } from "../../middleware/index.js";
import * as requestsService from "./requests.service.js";
import type { Actor, ListScope } from "./requests.service.js";

const actorOf = (req: Request): Actor => ({
  userId: req.userId!, name: req.authUser!.name, email: req.authUser!.email,
  role: req.authUser!.role, status: req.authUser!.status,
});
const list = (scope: ListScope, req: Request, res: Response) =>
  requestsService.listRequests(scope, req.userId, req.query as Record<string, unknown>).then((d) => ok(res, d));

export const listPublicRequests = (req: Request, res: Response) => list("public", req, res);
export const listMyRequests = (req: Request, res: Response) => list("mine", req, res);
export const listAllRequests = (req: Request, res: Response) => list("all", req, res);

export async function getRequestById(req: Request, res: Response) {
  return ok(res, await requestsService.getRequest(String(req.params.id), undefined, actorOf(req)));
}

export async function createRequest(req: Request, res: Response) {
  return ok(res, await requestsService.createRequest(actorOf(req), req.body ?? {}), 201);
}

export async function updateRequest(req: Request, res: Response) {
  return ok(res, await requestsService.updateRequest(actorOf(req), String(req.params.id), req.body ?? {}));
}

export async function deleteRequest(req: Request, res: Response) {
  return ok(res, await requestsService.deleteRequest(actorOf(req), String(req.params.id)));
}

export async function claimRequest(req: Request, res: Response) {
  return ok(res, await requestsService.claimRequest(actorOf(req), String(req.params.id)));
}

export async function changeRequestStatus(req: Request, res: Response) {
  return ok(res, await requestsService.changeRequestStatus(actorOf(req), String(req.params.id), req.body ?? {}));
}
