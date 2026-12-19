import type { Request, Response } from "express";
import { ok } from "../../middleware/index.js";
import * as usersService from "./users.service.js";

export async function getMe(req: Request, res: Response) {
  return ok(res, await usersService.getCurrentUser(req.userId!));
}

export async function updateMyProfile(req: Request, res: Response) {
  return ok(res, await usersService.updateCurrentUserProfile(req.userId!, req.body ?? {}));
}

export async function listAdminUsers(req: Request, res: Response) {
  return ok(res, await usersService.listUsers(req.query as Record<string, unknown>));
}

export async function updateAdminUser(req: Request, res: Response) {
  return ok(res, await usersService.updateUserByAdmin(req.userId!, String(req.params.id), req.body ?? {}));
}

export async function getDashboardStats(_req: Request, res: Response) {
  return ok(res, await usersService.getDashboardStats());
}

export async function getDashboardRecent(req: Request, res: Response) {
  return ok(res, await usersService.getRecentRequests(req.userId!, req.authUser!.role));
}
