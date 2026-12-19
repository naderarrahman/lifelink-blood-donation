import { Router } from "express";
import { asyncH, optionalAuth, rateLimit } from "../../middleware/index.js";
import { postChatbotMessage } from "./chatbot.controller.js";

export const chatbotRouter = Router();

chatbotRouter.post("/chatbot", optionalAuth, rateLimit(20, 60_000, (r) => r.userId ?? (r.ip ?? "ip")), asyncH(postChatbotMessage));
