import { Router } from "express";
import { asyncH, requireActive, requireAuth } from "../../middleware/index.js";
import { createCheckout, getFundings, verifyCheckout } from "./funding.controller.js";

export const fundingRouter = Router();

fundingRouter.get("/funding", requireAuth, asyncH(getFundings));
fundingRouter.post("/funding/checkout", requireAuth, requireActive, asyncH(createCheckout));
fundingRouter.post("/funding/verify", requireAuth, requireActive, asyncH(verifyCheckout));
