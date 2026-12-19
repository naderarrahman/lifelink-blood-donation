import assert from "node:assert/strict";
import { test } from "node:test";
import type { Db } from "mongodb";
import { ensureIndexes } from "./database.js";

function stubDb(failTimes: number) {
  let calls = 0;
  const db = {
    collection: () => ({
      createIndex: async () => {
        calls++;
        if (calls <= failTimes) throw new Error("mongodb://user:secret@host internal detail");
        return "ok";
      },
    }),
  } as unknown as Db;
  return { db, calls: () => calls };
}

test("ensureIndexes rethrows a sanitized error and retries on next call", async () => {
  const { db, calls } = stubDb(Number.POSITIVE_INFINITY);
  await assert.rejects(ensureIndexes(db), (e: Error) => e.message === "Database index setup failed" && !e.message.includes("secret"));
  assert.equal(calls(), 6);
  // Cache was reset: a second call re-attempts all indexes instead of reusing the rejected promise.
  await assert.rejects(ensureIndexes(db), /Database index setup failed/);
  assert.equal(calls(), 12);
});

test("ensureIndexes resolves once creation succeeds", async () => {
  const { db, calls } = stubDb(0);
  await ensureIndexes(db);
  assert.equal(calls(), 6);
});
