import type { Request, Response } from "express";
import { ok } from "../../middleware/index.js";
import { submitContactMessage } from "./contact.service.js";

export async function postContactMessage(req: Request, res: Response) {
  return ok(res, await submitContactMessage(req.body ?? {}), 201);
}
