import { Router } from "express";
import { asyncH, rateLimit } from "../../middleware/index.js";
import { postContactMessage } from "./contact.controller.js";

export const contactRouter = Router();

contactRouter.post("/contact", rateLimit(10), asyncH(postContactMessage));


