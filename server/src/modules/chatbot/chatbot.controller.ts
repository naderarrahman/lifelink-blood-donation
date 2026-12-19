import type { Request, Response } from "express";
import { chatSchema, parse } from "../../shared/domain.js";
import { ok } from "../../middleware/index.js";
import { askChatbot } from "./chatbot.service.js";

export async function postChatbotMessage(req: Request, res: Response) {
  const body = parse(chatSchema, req.body ?? {});
  return ok(res, await askChatbot(body));
}
