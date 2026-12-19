import { Router } from "express";
import { asyncH, requireAuth, requireRole } from "../../middleware/index.js";
import {
  getDashboardRecent, getDashboardStats, getMe, listAdminUsers, updateAdminUser, updateMyProfile,
} from "./users.controller.js";

export const usersRouter = Router();

usersRouter.get("/users/me", requireAuth, asyncH(getMe));
usersRouter.patch("/users/me/profile", requireAuth, asyncH(updateMyProfile));
usersRouter.get("/admin/users", requireAuth, requireRole("admin"), asyncH(listAdminUsers));
usersRouter.patch("/admin/users/:id", requireAuth, requireRole("admin"), asyncH(updateAdminUser));
usersRouter.get("/dashboard/stats", requireAuth, requireRole("admin", "volunteer"), asyncH(getDashboardStats));
usersRouter.get("/dashboard/recent", requireAuth, requireRole("donor", "volunteer", "admin"), asyncH(getDashboardRecent));
