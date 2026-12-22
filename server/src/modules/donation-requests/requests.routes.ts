import { Router } from "express";
import { asyncH, requireActive, requireAuth, requireRole } from "../../middleware/index.js";
import {
  changeRequestStatus, claimRequest, createRequest, deleteRequest,
  getRequestById, listAllRequests, listMyRequests, listPublicRequests, updateRequest,
} from "./requests.controller.js";

export const requestsRouter = Router();

requestsRouter.get("/donation-requests/public", asyncH(listPublicRequests));
requestsRouter.get("/dashboard/my-requests", requireAuth, requireRole("donor", "admin"), asyncH(listMyRequests));
requestsRouter.get("/dashboard/all-requests", requireAuth, requireRole("admin", "volunteer"), requireActive, asyncH(listAllRequests));
requestsRouter.get("/donation-requests/:id", requireAuth, requireActive, asyncH(getRequestById));
requestsRouter.post("/donation-requests", requireAuth, requireRole("donor", "admin"), requireActive, asyncH(createRequest));
requestsRouter.patch("/donation-requests/:id", requireAuth, requireActive, asyncH(updateRequest));
requestsRouter.delete("/donation-requests/:id", requireAuth, requireActive, asyncH(deleteRequest));
requestsRouter.post("/donation-requests/:id/claim", requireAuth, requireRole("donor", "admin"), requireActive, asyncH(claimRequest));
requestsRouter.patch("/donation-requests/:id/status", requireAuth, requireActive, asyncH(changeRequestStatus));
