import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../shared/domain.js";
import { createRequireAuth, requireActive, requireRole, subjectFromPayload, type AuthDeps } from "./index.js";
import { requestsRouter } from "../modules/donation-requests/requests.routes.js";
import { usersRouter } from "../modules/users/users.routes.js";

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

test("Phase 3: route middleware guards match RBAC and active-account policy", async () => {
  const stackOf = (router: { stack: any[] }, path: string, method: string) => {
    const layer = router.stack.find((l) => l.route?.path === path && l.route?.methods?.[method]);
    assert.ok(layer, `Expected route ${method.toUpperCase()} ${path}`);
    return layer.route.stack.map((s: any) => s.handle);
  };
  const runChain = async (handlers: any[], authUser: Record<string, unknown>) => {
    const req: any = { headers: {}, authUser };
    for (const h of handlers.slice(0, -1)) {
      const err: unknown = await new Promise((r) => h(req, {}, (e?: unknown) => r(e ?? null)));
      if (err) return err;
    }
    return null;
  };
  const skipAuth = (handlers: any[]) => handlers.slice(1); // bypass JWT/DB lookup in unit test

  // GET /dashboard/my-requests: donor/admin allowed, volunteer -> 403
  const myReqChain = skipAuth(stackOf(requestsRouter as any, "/dashboard/my-requests", "get"));
  noErr(await runChain(myReqChain, { role: "donor", status: "active" }));
  noErr(await runChain(myReqChain, { role: "admin", status: "active" }));
  isApiErr(await runChain(myReqChain, { role: "volunteer", status: "active" }), 403, "Forbidden");

  // GET /dashboard/all-requests: active admin/volunteer allowed, blocked -> 403, donor -> 403
  const allReqChain = skipAuth(stackOf(requestsRouter as any, "/dashboard/all-requests", "get"));
  noErr(await runChain(allReqChain, { role: "volunteer", status: "active" }));
  isApiErr(await runChain(allReqChain, { role: "volunteer", status: "blocked" }), 403, "Blocked users cannot perform this action");
  isApiErr(await runChain(allReqChain, { role: "donor", status: "active" }), 403, "Forbidden");

  // GET /donation-requests/:id: active allowed, blocked -> 403
  const detailChain = skipAuth(stackOf(requestsRouter as any, "/donation-requests/:id", "get"));
  noErr(await runChain(detailChain, { role: "donor", status: "active" }));
  isApiErr(await runChain(detailChain, { role: "donor", status: "blocked" }), 403, "Blocked users cannot perform this action");

  // GET /dashboard/stats: active admin/volunteer allowed, blocked -> 403, donor -> 403
  const statsChain = skipAuth(stackOf(usersRouter as any, "/dashboard/stats", "get"));
  noErr(await runChain(statsChain, { role: "admin", status: "active" }));
  isApiErr(await runChain(statsChain, { role: "admin", status: "blocked" }), 403, "Blocked users cannot perform this action");
  isApiErr(await runChain(statsChain, { role: "donor", status: "active" }), 403, "Forbidden");

  // GET /users/me & PATCH /users/me/profile: blocked users retain access to view blocked status / profile
  const meChain = skipAuth(stackOf(usersRouter as any, "/users/me", "get"));
  noErr(await runChain(meChain, { role: "donor", status: "blocked" }));
  const profileChain = skipAuth(stackOf(usersRouter as any, "/users/me/profile", "patch"));
  noErr(await runChain(profileChain, { role: "donor", status: "blocked" }));
});
