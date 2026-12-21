import assert from "node:assert/strict";
import { test } from "node:test";
import { ObjectId, type Db } from "mongodb";
import { closeDb, ensureIndexes, findUserById, initDatabase, userIdFilter } from "./database.js";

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

test("A04 initDatabase resolves the db only after ensuring all indexes (incl. unique transactionId)", async () => {
  await closeDb(); // reset memoized index state from earlier tests
  const seen: string[] = [];
  const db = {
    collection: (name: string) => ({
      createIndex: async (fields: Record<string, number>, opts?: { unique?: boolean }) => {
        seen.push(`${name}:${JSON.stringify(fields)}${opts?.unique ? ":unique" : ""}`);
        return "ok";
      },
    }),
  } as unknown as Db;
  const out = await initDatabase(async () => db);
  assert.equal(out, db);
  assert.equal(seen.length, 6);
  assert.ok(seen.some((s) => s === 'fundings:{"transactionId":1}:unique'));
  // Memoized: a repeat init shares the same run instead of recreating indexes.
  await initDatabase(async () => db);
  assert.equal(seen.length, 6);
});

test("A04 initDatabase propagates sanitized index failures and allows retry", async () => {
  await closeDb();
  const failing = stubDb(Number.POSITIVE_INFINITY);
  await assert.rejects(
    initDatabase(async () => failing.db),
    (e: Error) => e.message === "Database index setup failed" && !e.message.includes("secret"),
  );
  const ok = stubDb(0);
  await initDatabase(async () => ok.db);
  assert.equal(ok.calls(), 6);
  await closeDb();
});

function stubUserDb(match: (filter: Record<string, unknown>) => Record<string, unknown> | null) {
  const collections: string[] = [];
  const filters: unknown[] = [];
  const db = {
    collection: (name: string) => {
      collections.push(name);
      return {
        findOne: async (filter: unknown) => { filters.push(filter); return match(filter as Record<string, unknown>); },
      };
    },
  } as unknown as Db;
  return { db, collections, filters };
}
const isOidClause = (f: Record<string, unknown>) => f._id instanceof ObjectId;

test("userIdFilter matches ObjectId-shaped and plain string ids", () => {
  const f1 = userIdFilter("507f1f77bcf86cd799439011") as { $or: Record<string, unknown>[] };
  assert.equal(f1.$or.length, 3);
  assert.deepEqual(f1.$or, [
    { _id: new ObjectId("507f1f77bcf86cd799439011") },
    { _id: "507f1f77bcf86cd799439011" },
    { id: "507f1f77bcf86cd799439011" },
  ]);
  const f2 = userIdFilter("betterauth-id-1") as { $or: Record<string, unknown>[] };
  assert.equal(f2.$or.length, 2);
  assert.deepEqual(f2.$or, [{ _id: "betterauth-id-1" }, { id: "betterauth-id-1" }]);
});

const HEX_ID = "507f1f77bcf86cd799439011";

test("findUserById: string _id match takes precedence and lookup stops immediately", async () => {
  const stringDoc = { _id: HEX_ID, name: "StringIdUser" };
  const { db, collections, filters } = stubUserDb((f) =>
    f._id === HEX_ID ? stringDoc : isOidClause(f) ? { _id: new ObjectId(HEX_ID), name: "OidUser" } : { id: HEX_ID, name: "IdFieldUser" });
  const out = await findUserById(db, HEX_ID);
  assert.equal(out, stringDoc);
  assert.deepEqual(collections, filters.map(() => "user"));
  assert.deepEqual(filters, [{ _id: HEX_ID }]);
});

test("findUserById: ObjectId _id is checked second when the string _id lookup misses", async () => {
  const oidDoc = { _id: new ObjectId(HEX_ID), name: "OidUser" };
  const { db, collections, filters } = stubUserDb((f) =>
    isOidClause(f) ? oidDoc : "id" in f ? { id: HEX_ID, name: "IdFieldUser" } : null);
  const out = await findUserById(db, HEX_ID);
  assert.equal(out, oidDoc);
  assert.deepEqual(collections, filters.map(() => "user"));
  assert.deepEqual(filters, [{ _id: HEX_ID }, { _id: new ObjectId(HEX_ID) }]);
});

test("findUserById: id field is checked last", async () => {
  const idDoc = { id: HEX_ID, name: "IdFieldUser" };
  const { db, collections, filters } = stubUserDb((f) => ("id" in f ? idDoc : null));
  const out = await findUserById(db, HEX_ID);
  assert.equal(out, idDoc);
  assert.deepEqual(collections, filters.map(() => "user"));
  assert.deepEqual(filters, [{ _id: HEX_ID }, { _id: new ObjectId(HEX_ID) }, { id: HEX_ID }]);
});

test("findUserById: invalid ObjectId id skips the ObjectId lookup", async () => {
  const idDoc = { id: "betterauth-id-1", name: "PlainUser" };
  const { db, collections, filters } = stubUserDb((f) => ("id" in f ? idDoc : null));
  const out = await findUserById(db, "betterauth-id-1");
  assert.equal(out, idDoc);
  assert.deepEqual(collections, filters.map(() => "user"));
  assert.deepEqual(filters, [{ _id: "betterauth-id-1" }, { id: "betterauth-id-1" }]);
});

test("findUserById: all misses return null after exhausting the candidates in order", async () => {
  const { db, collections, filters } = stubUserDb(() => null);
  const out = await findUserById(db, HEX_ID);
  assert.equal(out, null);
  assert.deepEqual(collections, filters.map(() => "user"));
  assert.deepEqual(filters, [{ _id: HEX_ID }, { _id: new ObjectId(HEX_ID) }, { id: HEX_ID }]);
});
