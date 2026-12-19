import type { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { ApiError } from "../shared/domain.js";
import { findUserById, getDb, serializeUser } from "../config/database.js";

export type AnyUser = ReturnType<typeof serializeUser>;
export type AuthenticatedUser = AnyUser;

declare global { namespace Express { interface Request { authUser?: AuthenticatedUser; userId?: string } } }

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;
const getJwks = () => (jwks ??= createRemoteJWKSet(new URL(env.jwksUrl)));

/** Only the standard `sub` claim identifies the user; custom claims (e.g. `id`) are never accepted. */
export function subjectFromPayload(payload: Record<string, unknown>): string {
  const sub = payload.sub;
  if (typeof sub !== "string" || !sub) throw new ApiError(401, "Invalid token subject");
  return sub;
}

/** Default JWT verification: signature via JWKS + exp/iss/aud enforced by jose. Returns the subject. */
async function verifyBearerToken(token: string): Promise<string> {
  let payload;
  try { payload = await jwtVerify(token, getJwks(), { issuer: env.jwtIssuer, audience: env.jwtAudience }); }
  catch { throw new ApiError(401, "Invalid or expired token"); }
  return subjectFromPayload(payload.payload);
}

/** Dependencies are injectable so unit tests can mock JWT verification and user resolution. */
export interface AuthDeps {
  verifyToken: (token: string) => Promise<string>;
  resolveUser: (sub: string) => Promise<Record<string, unknown> | null>;
}

export function createRequireAuth(deps: AuthDeps) {
  return async function requireAuth(req: Request, _res: Response, next: NextFunction) {
    try {
      const header = req.headers.authorization ?? "";
      if (!header.startsWith("Bearer ")) throw new ApiError(401, "Missing bearer token");
      const token = header.slice(7).trim();
      if (!token) throw new ApiError(401, "Missing bearer token");
      const sub = await deps.verifyToken(token);
      // The string subject is used as-is (never blindly converted to ObjectId);
      // findUserById tries the stored _id/id representations.
      const raw = await deps.resolveUser(sub);
      if (!raw) throw new ApiError(401, "User not found");
      req.userId = sub;
      // serializeUser whitelists fields — password hashes/tokens never reach req.authUser.
      req.authUser = serializeUser(raw);
      next();
    } catch (e) { next(e); }
  };
}

export const requireAuth = createRequireAuth({
  verifyToken: verifyBearerToken,
  resolveUser: async (sub) => findUserById(await getDb(), sub) as Promise<Record<string, unknown> | null>,
});
/** Optional auth: attaches user when a valid token is present, never rejects. */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.headers.authorization?.startsWith("Bearer ")) return next();
  requireAuth(req, _res, (err?: unknown) => { if (err) { req.authUser = undefined; req.userId = undefined; } next(); });
}
export const requireRole = (...roles: string[]) => (req: Request, _res: Response, next: NextFunction) => {
  if (!req.authUser) return next(new ApiError(401, "Authentication required"));
  return roles.includes(req.authUser.role) ? next() : next(new ApiError(403, "Forbidden"));
};
export const requireActive = (req: Request, _res: Response, next: NextFunction) =>
  req.authUser?.status === "blocked" ? next(new ApiError(403, "Blocked users cannot perform this action")) : next();

export function rateLimit(limit: number, windowMs = 60_000, keyFn: (req: Request) => string = (r) => r.ip ?? "ip") {
  const hits = new Map<string, number[]>();
  return (req: Request, _res: Response, next: NextFunction) => {
    const now = Date.now(); const key = keyFn(req);
    const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (arr.length >= limit) return next(new ApiError(429, "Too many requests, please try again shortly"));
    arr.push(now); hits.set(key, arr); next();
  };
}
export { asyncH } from "../shared/utils/asyncHandler.js";
export { requestLogger } from "../shared/utils/requestLogger.js";

function fail(res: Response, status: number, code: string, message: string, details?: unknown) {
  return res.status(status).json({ success: false, code, message, ...(details ? { errors: details } : {}) });
}

/**
 * Centralized error formatting. Contract stays `{ success:false, message, errors? }`
 * plus an additive `code`. Unknown errors are logged by name only and never
 * exposed to clients (in any environment).
 */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) return fail(res, err.status, err.code, err.message, err.details);
  if (err instanceof ZodError) {
    return fail(res, 400, "VALIDATION_FAILED", "Validation failed", err.issues.map((i) => ({ path: i.path.join("."), message: i.message })));
  }
  const e = err as { name?: string; code?: unknown; type?: string; status?: number } | null;
  if (err instanceof SyntaxError || e?.type === "entity.parse.failed") {
    return fail(res, 400, "BAD_REQUEST", "Invalid JSON body");
  }
  if (e?.code === 11000) return fail(res, 409, "CONFLICT", "Resource already exists");
  console.error("[error]", err instanceof Error ? err.name : "unknown error");
  return fail(res, 500, "INTERNAL_ERROR", "Internal server error");
}
export const ok = (res: Response, data: unknown, status = 200) => res.status(status).json({ success: true, data });
