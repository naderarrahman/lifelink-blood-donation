import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../shared/domain.js";
import { createRequireAuth, requireActive, requireRole, subjectFromPayload, type AuthDeps } from "./index.js";

const TOKEN = "super-secret-token-value";
const rawDonor = {
  _id: "user-123", id: "user-123", name: "Donor One", email: "donor@example.com",
  image: "https://img.example.com/a.png", bloodGroup: "O+", district: "Dhaka", upazila: "Mirpur",
  role: "donor", status: "active",
  password: "hashed-password", // must never reach req.authUser
  sessionToken: "should-not-leak",
};
const okDeps = (over: Partial<AuthDeps> = {}): AuthDeps => ({
  verifyToken: async (t) => { if (t !== TOKEN) throw new ApiError(401, "Invalid or expired token"); return "user-123"; },
  resolveUser: async () => rawDonor,
  ...over,
});
const run = async (mw: (req: any, res: any, next: any) => unknown, headers: Record<string, string> = {}) => {
  const req: any = { headers, authUser: undefined, userId: undefined };
  const err: unknown = await new Promise((resolve) => { void mw(req, {}, (e?: unknown) => resolve(e ?? null)); });
  return { req, err };
};
const noErr = (err: unknown) => assert.equal(err, null);
const isApiErr = (err: unknown, status: number, msg?: string) => {
  assert.ok(err instanceof ApiError, `expected ApiError, got ${String(err)}`);
  assert.equal((err as ApiError).status, status);
  if (msg) assert.equal((err as ApiError).message, msg);
};

test("missing Authorization header -> 401", async () => {
  const { err } = await run(createRequireAuth(okDeps()), {});
  isApiErr(err, 401, "Missing bearer token");
});
test("malformed Bearer headers -> 401", async () => {
  for (const h of ["Bearer", "Bearer ", `bearer ${TOKEN}`, `Token ${TOKEN}`, TOKEN]) {
    const { err } = await run(createRequireAuth(okDeps()), { authorization: h });
    isApiErr(err, 401);
  }
});
test("invalid or expired token -> 401, token not echoed", async () => {
  const { err } = await run(createRequireAuth(okDeps()), { authorization: "Bearer wrong-token" });
  isApiErr(err, 401, "Invalid or expired token");
  assert.ok(!(err as ApiError).message.includes("wrong-token"));
});
test("invalid issuer/audience is rejected by configured verification -> 401", async () => {
  // Production verifyBearerToken passes issuer/audience to jose, which throws on
  // mismatch; here the injected verifier simulates that rejection for a token
  // with the wrong iss/aud while the matching token passes.
  const deps = okDeps({ verifyToken: async (t) => {
    if (t === "wrong-issuer-token") throw new ApiError(401, "Invalid or expired token");
    return "user-123";
  } });
  isApiErr((await run(createRequireAuth(deps), { authorization: "Bearer wrong-issuer-token" })).err, 401);
  noErr((await run(createRequireAuth(deps), { authorization: `Bearer ${TOKEN}` })).err);
});
test("subjectFromPayload requires a non-empty string sub (id claim is not a fallback)", async () => {
  assert.equal(subjectFromPayload({ sub: "user-123" }), "user-123");
  for (const p of [{ id: "user-123" }, { sub: "" }, { sub: 123 }, { sub: null }, {}]) {
    assert.throws(() => subjectFromPayload(p), (e: unknown) => e instanceof ApiError && e.status === 401 && e.message === "Invalid token subject");
  }
  // Through the middleware: an otherwise-valid token whose payload lacks sub is
  // rejected even though it carries an id claim.
  const deps = okDeps({ verifyToken: async () => subjectFromPayload({ id: "user-123", email: "donor@example.com" }) });
  const { err } = await run(createRequireAuth(deps), { authorization: `Bearer ${TOKEN}` });
  isApiErr(err, 401, "Invalid token subject");
});
test("valid token but no matching database user -> 401", async () => {
  const { err } = await run(createRequireAuth(okDeps({ resolveUser: async () => null })), { authorization: `Bearer ${TOKEN}` });
  isApiErr(err, 401, "User not found");
});
test("successful auth attaches DB-resolved user without sensitive fields", async () => {
  const { req, err } = await run(createRequireAuth(okDeps()), { authorization: `Bearer ${TOKEN}` });
  noErr(err);
  assert.equal(req.userId, "user-123");
  assert.equal(req.authUser.role, "donor");
  assert.equal(req.authUser.email, "donor@example.com");
  const json = JSON.stringify(req.authUser);
  for (const leak of ["hashed-password", "should-not-leak", TOKEN]) assert.ok(!json.includes(leak), leak);
});
test("role/status come from the DB record, not from token claims", async () => {
  // Token verifier only yields a subject; a DB record saying admin/blocked wins.
  const deps = okDeps({ resolveUser: async () => ({ ...rawDonor, role: "admin", status: "blocked" }) });
  const { req, err } = await run(createRequireAuth(deps), { authorization: `Bearer ${TOKEN}` });
  noErr(err);
  assert.equal(req.authUser.role, "admin");
  assert.equal(req.authUser.status, "blocked");
});
test("blocked user: authenticated context resolves, requireActive rejects with 403", async () => {
  const deps = okDeps({ resolveUser: async () => ({ ...rawDonor, status: "blocked" }) });
  const { req, err } = await run(createRequireAuth(deps), { authorization: `Bearer ${TOKEN}` });
  noErr(err);
  const blocked = await run(requireActive, {});
  // requireActive reads req.authUser, so drive it with the resolved request:
  const direct: any = { headers: {}, authUser: req.authUser };
  const e2: unknown = await new Promise((r) => requireActive(direct, {} as any, (e?: unknown) => r(e ?? null)));
  isApiErr(e2, 403, "Blocked users cannot perform this action");
  void blocked;
  const activeReq: any = { headers: {}, authUser: { ...req.authUser, status: "active" } };
  const e3: unknown = await new Promise((r) => requireActive(activeReq, {} as any, (e?: unknown) => r(e ?? null)));
  noErr(e3);
});
test("F11-G3: blocked admin passes requireRole but is rejected by requireActive; active admin passes both", async () => {
  const call = async (mw: any, req: any) => {
    const e: unknown = await new Promise((r) => mw(req, {}, (err?: unknown) => r(err ?? null)));
    return e;
  };
  const blockedAdmin: any = { headers: {}, authUser: { role: "admin", status: "blocked" } };
  noErr(await call(requireRole("admin"), blockedAdmin));
  isApiErr(await call(requireActive, blockedAdmin), 403, "Blocked users cannot perform this action");
  const activeAdmin: any = { headers: {}, authUser: { role: "admin", status: "active" } };
  noErr(await call(requireRole("admin"), activeAdmin));
  noErr(await call(requireActive, activeAdmin));
});

test("requireRole: allowed role passes, disallowed 403, unauthenticated 401", async () => {
  const call = async (mw: any, req: any) => {
    const e: unknown = await new Promise((r) => mw(req, {}, (err?: unknown) => r(err ?? null)));
    return e;
  };
  noErr(await call(requireRole("admin", "donor"), { headers: {}, authUser: { role: "donor", status: "active" } }));
  isApiErr(await call(requireRole("admin"), { headers: {}, authUser: { role: "donor", status: "active" } }), 403, "Forbidden");
  isApiErr(await call(requireRole("admin"), { headers: {} }), 401, "Authentication required");
});
