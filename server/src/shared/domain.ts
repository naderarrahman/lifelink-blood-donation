import { z } from "zod";

import { ApiError } from "./errors/ApiError.js";
export { ApiError };
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export const REQUEST_STATUSES = ["pending", "inprogress", "done", "canceled"] as const;
export const ROLES = ["donor", "volunteer", "admin"] as const;
export type Role = (typeof ROLES)[number];
export type ReqStatus = (typeof REQUEST_STATUSES)[number];

const bloodGroup = z.enum(BLOOD_GROUPS);
const reqFields = z.object({
  recipientName: z.string().trim().min(2).max(120),
  recipientDistrict: z.string().trim().min(2).max(80),
  recipientUpazila: z.string().trim().min(2).max(80),
  hospitalName: z.string().trim().min(2).max(160),
  fullAddress: z.string().trim().min(3).max(300),
  bloodGroup,
  donationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  donationTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Use HH:MM"),
  requestMessage: z.string().trim().min(10).max(2000),
});
export const createRequestSchema = reqFields;
export const updateRequestSchema = reqFields.partial();
export const statusSchema = z.object({ status: z.enum(REQUEST_STATUSES) });
export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  avatar: z.string().url().max(500).optional(),
  image: z.string().url().max(500).optional(),
  bloodGroup: bloodGroup.optional(),
  district: z.string().trim().min(2).max(80).optional(),
  upazila: z.string().trim().min(2).max(80).optional(),
}).strict();
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email().max(160),
  message: z.string().trim().min(5).max(2000),
});
export const chatSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(2000) })).max(10).optional(),
});
export const checkoutSchema = z.object({ amount: z.number().min(1).max(100000) });
export const adminUserSchema = z.object({
  role: z.enum(ROLES).optional(),
  status: z.enum(["active", "blocked"]).optional(),
}).refine((v) => v.role || v.status, "role or status required");

/** Allowed status transitions per actor. Returns true if allowed. */
export function canTransition(actorRole: string, isOwner: boolean, from: string, to: string): boolean {
  if (from === to) return false;
  if (actorRole === "admin") {
    return (from === "pending" && (to === "inprogress" || to === "canceled"))
      || (from === "inprogress" && (to === "done" || to === "canceled"));
  }
  if (actorRole === "volunteer") return (from === "pending" && to === "inprogress") || (from === "inprogress" && to === "done");
  if (isOwner) return from === "inprogress" && (to === "done" || to === "canceled");
  return false;
}
export const pagination = (q: Record<string, unknown>) => {
  const page = Math.max(1, Number(q.page ?? 1) || 1);
  const limit = Math.min(100, Math.max(1, Number(q.limit ?? 10) || 10));
  return { page, limit, skip: (page - 1) * limit };
};
export function parse<T>(schema: z.ZodType<T>, data: unknown): T {
  const r = schema.safeParse(data);
  if (!r.success) throw new ApiError(400, "Validation failed", r.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })));
  return r.data;
}
