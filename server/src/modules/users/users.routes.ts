import { Router } from "express";
import { asyncH, requireActive, requireAuth, requireRole } from "../../middleware/index.js";
import {
  getDashboardRecent, getDashboardStats, getMe, listAdminUsers, updateAdminUser, updateMyProfile,
} from "./users.controller.js";

export const usersRouter = Router();

usersRouter.get("/users/me", requireAuth, asyncH(getMe));
usersRouter.patch("/users/me/profile", requireAuth, asyncH(updateMyProfile));
usersRouter.get("/admin/users", requireAuth, requireRole("admin"), requireActive, asyncH(listAdminUsers));
usersRouter.patch("/admin/users/:id", requireAuth, requireRole("admin"), requireActive, asyncH(updateAdminUser));
usersRouter.get("/dashboard/stats", requireAuth, requireRole("admin", "volunteer"), requireActive, asyncH(getDashboardStats));
usersRouter.get("/dashboard/recent", requireAuth, requireRole("donor", "volunteer", "admin"), asyncH(getDashboardRecent));
