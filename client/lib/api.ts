import { getJwt } from "./auth-client";

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export class ApiRequestError extends Error { constructor(public status: number, message: string) { super(message); } }
export function errMsg(e: unknown, fallback: string): string {
  if (e instanceof Error && e.message) return e.message;
  return fallback;
}

async function request<T>(path: string, opts: RequestInit & { auth?: boolean } = {}): Promise<T> {
  const { auth = true, headers, ...init } = opts;
  const h = new Headers(headers);
  if (init.body && typeof init.body === "string" && !h.has("content-type")) h.set("content-type", "application/json");
  if (auth) { const t = await getJwt(); if (t) h.set("authorization", `Bearer ${t}`); }
  let res: Response;
  try { res = await fetch(`${API_BASE}${path}`, { ...init, headers: h }); }
  catch { throw new ApiRequestError(0, "Cannot reach the server. Please check that the API is running."); }
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ApiRequestError(res.status, json?.message || `Request failed (${res.status})`);
  return (json?.data ?? json) as T;
}
export const api = {
  get: <T>(p: string) => request<T>(p),
  post: <T>(p: string, body?: unknown) => request<T>(p, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(p: string, body?: unknown) => request<T>(p, { method: "PATCH", body: body ? JSON.stringify(body) : undefined }),
  del: <T>(p: string) => request<T>(p, { method: "DELETE" }),
  publicGet: <T>(p: string) => request<T>(p, { auth: false }),
  publicPost: <T>(p: string, body: unknown) => request<T>(p, { method: "POST", body: JSON.stringify(body), auth: false }),
};
export async function uploadAvatar(file: File): Promise<string> {
  const fd = new FormData(); fd.append("file", file);
  const res = await fetch("/api/upload-avatar", { method: "POST", body: fd });
  const j = await res.json().catch(() => null);
  if (!res.ok) throw new Error(j?.message || "Avatar upload failed");
  return j.url as string;
}
