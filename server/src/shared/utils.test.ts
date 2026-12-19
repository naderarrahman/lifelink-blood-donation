import assert from "node:assert/strict";
import { test } from "node:test";
import { EventEmitter } from "node:events";
import { z, ZodError } from "zod";
import { errorHandler } from "../middleware/index.js";
import { ApiError } from "./domain.js";
import { paginateMeta, pagination } from "./utils/pagination.js";
import { requestLogger } from "./utils/requestLogger.js";

function mockRes() {
  const res = { statusCode: 0, body: undefined as any,
    status(c: number) { this.statusCode = c; return this; },
    json(b: unknown) { this.body = b; return this; } };
  return res;
}
const call = (err: unknown) => { const res = mockRes(); errorHandler(err, {} as any, res as any, (() => {}) as any); return res; };

test("ApiError carries a default code per status, overridable", () => {
  assert.equal(new ApiError(404, "nope").code, "NOT_FOUND");
  assert.equal(new ApiError(503, "down").code, "SERVICE_UNAVAILABLE");
  assert.equal(new ApiError(400, "x", undefined, "CUSTOM").code, "CUSTOM");
});

test("errorHandler preserves {success,message,errors} contract and adds code", () => {
  const r = call(new ApiError(400, "Validation failed", [{ path: "email", message: "bad" }]));
  assert.equal(r.statusCode, 400);
  assert.deepEqual(r.body, { success: false, code: "BAD_REQUEST", message: "Validation failed", errors: [{ path: "email", message: "bad" }] });
});

test("errorHandler maps ZodError, malformed JSON and duplicate-key errors", () => {
  const zr = z.object({ email: z.string().email() }).safeParse({ email: "x" });
  assert.ok(zr.success === false);
  const zres = call(zr.success === false ? zr.error : new ZodError([]));
  assert.equal(zres.statusCode, 400); assert.equal(zres.body.code, "VALIDATION_FAILED");

  const syn = new SyntaxError("Unexpected token mongodb://user:pass@host in JSON");
  const sres = call(syn);
  assert.equal(sres.statusCode, 400); assert.equal(sres.body.message, "Invalid JSON body");
  assert.ok(!JSON.stringify(sres.body).includes("mongodb"));

  const dup = Object.assign(new Error("E11000 dup key mongodb://user:pass@host"), { code: 11000 });
  const dres = call(dup);
  assert.equal(dres.statusCode, 409); assert.equal(dres.body.code, "CONFLICT");
});

test("errorHandler never leaks unknown error details", () => {
  const r = call(new Error("connect mongodb://user:secret@cluster failed"));
  assert.equal(r.statusCode, 500);
  assert.equal(r.body.message, "Internal server error");
  assert.equal(r.body.code, "INTERNAL_ERROR");
  assert.ok(!JSON.stringify(r.body).includes("secret"));
});

test("pagination clamps values as before; paginateMeta matches legacy shape", () => {
  assert.deepEqual(pagination({}), { page: 1, limit: 10, skip: 0 });
  assert.deepEqual(pagination({ page: "3", limit: "500" }), { page: 3, limit: 100, skip: 200 });
  assert.deepEqual(pagination({ page: "-2", limit: "0" }), { page: 1, limit: 10, skip: 0 }); // legacy: 0 is falsy -> default 10
  assert.deepEqual(paginateMeta(25, 2, 10), { page: 2, limit: 10, total: 25, pages: 3 });
  assert.deepEqual(paginateMeta(0, 1, 10), { page: 1, limit: 10, total: 0, pages: 1 });
});

test("requestLogger logs method/path/status/duration only (no query, headers or body)", () => {
  const lines: string[] = [];
  const mw = requestLogger((l) => lines.push(l));
  const req = { method: "GET", path: "/api/donors/search", originalUrl: "/api/donors/search?email=a@b.com&token=secret123",
    headers: { authorization: "Bearer secret123" }, body: { password: "hunter2" } } as any;
  const res = Object.assign(new EventEmitter(), { statusCode: 200 }) as any;
  let advanced = false;
  mw(req, res, () => { advanced = true; });
  res.emit("finish");
  assert.equal(advanced, true);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /^\[req\] GET \/api\/donors\/search 200 \d+ms$/);
  for (const leak of ["secret123", "hunter2", "a@b.com", "authorization"]) assert.ok(!lines[0].includes(leak), leak);
});
