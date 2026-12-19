import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../../shared/domain.js";
import type { ContactMessageDoc } from "./contact.repository.js";
import { submitContactMessage, type ContactRepository } from "./contact.service.js";

const VALID = { name: "Jane Doe", email: "jane@example.com", message: "Hello, I need help." };
const FAKE_ID = "507f1f77bcf86cd799439011";
const isValidationError = (e: unknown) =>
  e instanceof ApiError && e.status === 400 && e.message === "Validation failed";

function fakeRepo(over: Partial<ContactRepository> = {}) {
  const docs: ContactMessageDoc[] = [];
  const repo: ContactRepository = {
    insertContactMessage: async (doc) => { docs.push(doc); return FAKE_ID; },
    ...over,
  };
  return { repo, docs };
}

test("valid submission: trims padded fields, inserts exactly the four document fields, returns the repository id", async () => {
  const { repo, docs } = fakeRepo();
  const before = new Date();
  const out = await submitContactMessage(
    { name: "  Jane Doe  ", email: "jane@example.com", message: "  Hello, I need help.  " },
    repo,
  );
  const after = new Date();
  assert.deepEqual(out, { id: FAKE_ID });
  assert.equal(docs.length, 1);
  assert.deepEqual(Object.keys(docs[0]).sort(), ["createdAt", "email", "message", "name"]);
  assert.equal(docs[0].name, "Jane Doe");
  assert.equal(docs[0].email, "jane@example.com");
  assert.equal(docs[0].message, "Hello, I need help.");
  assert.ok(docs[0].createdAt instanceof Date);
  assert.ok(docs[0].createdAt.getTime() >= before.getTime() && docs[0].createdAt.getTime() <= after.getTime());
});

test("validation failures: exact ApiError 400 and repository is never called", async () => {
  const cases: [string, unknown][] = [
    ["empty object", {}],
    ["undefined body", undefined],
    ["null body", null],
    ["missing name", { email: VALID.email, message: VALID.message }],
    ["missing email", { name: VALID.name, message: VALID.message }],
    ["missing message", { name: VALID.name, email: VALID.email }],
    ["short name", { ...VALID, name: "A" }],
    ["invalid email", { ...VALID, email: "nope" }],
    ["short message", { ...VALID, message: "hi" }],
    ["whitespace-only name", { ...VALID, name: "   " }],
    ["whitespace-only message", { ...VALID, message: "     " }],
    ["numeric name", { ...VALID, name: 123 }],
    ["numeric email", { ...VALID, email: 42 }],
    ["object message", { ...VALID, message: { text: "hi there" } }],
    ["overlong name", { ...VALID, name: "x".repeat(81) }],
    ["overlong message", { ...VALID, message: "x".repeat(2001) }],
  ];
  for (const [label, input] of cases) {
    const { repo, docs } = fakeRepo();
    await assert.rejects(submitContactMessage(input, repo), isValidationError, label);
    assert.equal(docs.length, 0, label);
  }
});

test("unknown fields are stripped by parsing and never inserted", async () => {
  const { repo, docs } = fakeRepo();
  const out = await submitContactMessage({ ...VALID, role: "admin", hacker: true }, repo);
  assert.deepEqual(out, { id: FAKE_ID });
  assert.equal(docs.length, 1);
  assert.deepEqual(Object.keys(docs[0]).sort(), ["createdAt", "email", "message", "name"]);
  assert.equal(docs[0].name, VALID.name);
  assert.equal(docs[0].email, VALID.email);
  assert.equal(docs[0].message, VALID.message);
  assert.ok(docs[0].createdAt instanceof Date);
});

test("repository ApiError 503 propagates unchanged", async () => {
  const err = new ApiError(503, "Database connection failed");
  const { repo } = fakeRepo({ insertContactMessage: async () => { throw err; } });
  await assert.rejects(submitContactMessage(VALID, repo), (e: unknown) => e === err);
});

test("repository generic Error propagates unchanged (same instance, message intact)", async () => {
  const err = new Error("mongodb://user:secret@host connection boom");
  const { repo } = fakeRepo({ insertContactMessage: async () => { throw err; } });
  await assert.rejects(submitContactMessage(VALID, repo), (e: unknown) => e === err);
});
