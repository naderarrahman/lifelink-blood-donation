import type { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { env } from "../config/env.js";
import { ApiError } from "../shared/domain.js";
import { findUserById, getDb, serializeUser } from "../config/database.js";

declare global { namespace Express { interface Request { authUser?: any; userId?: string } } }
export type AnyUser = ReturnType<typeof serializeUser>;

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;
const getJwks = () => (jwks ??= createRemoteJWKSet(new URL(env.jwksUrl)));

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization ?? "";
    if (!header.startsWith("Bearer ")) throw new ApiError(401, "Missing bearer token");
    const token = header.slice(7);
    let payload;
    try { payload = await jwtVerify(token, getJwks(), { issuer: env.jwtIssuer, audience: env.jwtAudience }); }
    catch { throw new ApiError(401, "Invalid or expired token"); }
    const sub = String(payload.payload.sub ?? (payload.payload as any).id ?? "");
    if (!sub) throw new ApiError(401, "Invalid token subject");
    const db = await getDb();
    const raw = await findUserById(db, sub);
    if (!raw) throw new ApiError(401, "User not found");
    req.userId = sub;
    req.authUser = serializeUser(raw as any);
    next();
  } catch (e) { next(e); }
}
/** Optional auth: attaches user when a valid token is present, never rejects. */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  if (!req.headers.authorization?.startsWith("Bearer ")) return next();
  requireAuth(req, _res, (err?: unknown) => { if (err) { req.authUser = undefined; req.userId = undefined; } next(); });
}
export const requireRole = (...roles: string[]) => (req: Request, _res: Response, next: NextFunction) =>
  req.authUser && roles.includes(req.authUser.role) ? next() : next(new ApiError(403, "Forbidden"));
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
export function asyncH(fn: (req: Request, res: Response) => Promise<unknown>) {
  return (req: Request, res: Response, next: NextFunction) => { fn(req, res).then(() => {}).catch(next); };
}
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) return res.status(err.status).json({ success: false, message: err.message, ...(err.details ? { errors: err.details } : {}) });
  console.error("[error]", err instanceof Error ? err.message : err);
  return res.status(500).json({ success: false, message: env.nodeEnv === "production" ? "Internal server error" : (err instanceof Error ? err.message : "Internal server error") });
}
export const ok = (res: Response, data: unknown, status = 200) => res.status(status).json({ success: true, data });
