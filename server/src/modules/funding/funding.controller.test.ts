import assert from "node:assert/strict";
import { test } from "node:test";
import { createStripeWebhookHandler } from "./funding.controller.js";
import type { FundingDeps, FundingRepository, StripeEventLike, StripeLike } from "./funding.service.js";
import type { FundingUpsertData } from "./funding.repository.js";
import * as realRepo from "./funding.repository.js";

const paidEvent: StripeEventLike = {
  type: "checkout.session.completed",
  data: { object: { id: "cs_wh_ctrl", payment_status: "paid", amount_total: 500, metadata: { userId: "u9", userName: "Web User", userEmail: "web@example.com" } } },
};

function fakeRes() {
  const r = {
    statusCode: 200,
    body: undefined as unknown,
    status(code: number) { this.statusCode = code; return this; },
    json(payload: unknown) { this.body = payload; return this; },
  };
  return r;
}
const reqWith = (sig: string | undefined, body: unknown = Buffer.from("{}")) =>
  ({ headers: sig ? { "stripe-signature": sig } : {}, body }) as never;

function fakeDeps(over: Partial<FundingDeps> = {}) {
  const records = new Map<string, FundingUpsertData>();
  const repo: FundingRepository = {
    toFundingListItem: (d) => realRepo.toFundingListItem(d),
    listPaidFundings: async () => ({ items: [], total: 0 }),
    // Mirrors the real repository's $setOnInsert semantics: first writer wins, repeats are no-ops.
    upsertFunding: async (d) => { if (!records.has(d.transactionId)) records.set(d.transactionId, d); },
    ...(over.repo ?? {}),
  };
  const stripe: StripeLike = {
    checkout: { sessions: {
      create: async () => ({ id: "unused" }),
      retrieve: async () => ({ id: "unused" }),
    } },
    webhooks: { constructEvent: () => paidEvent },
    ...(over.stripe ?? {}),
  };
  const deps: FundingDeps = { repo, stripe, webhookSecret: "whsec_test", clientUrl: "https://app.example.com", ...over };
  return { deps, records };
}

test("A04 webhook: database write failure returns retryable 500, never acknowledges", async () => {
  const { deps } = fakeDeps({
    repo: {
      toFundingListItem: (d) => realRepo.toFundingListItem(d),
      listPaidFundings: async () => ({ items: [], total: 0 }),
      upsertFunding: async () => { throw new Error("db unavailable"); },
    },
  });
  const res = fakeRes();
  await createStripeWebhookHandler(deps)(reqWith("sig_1"), res as never);
  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, { success: false, message: "Webhook processing failed" });
});

test("A04 webhook: successful persistence acknowledges; duplicate delivery stays idempotent", async () => {
  const { deps, records } = fakeDeps();
  const handler = createStripeWebhookHandler(deps);
  const first = fakeRes();
  await handler(reqWith("sig_1"), first as never);
  assert.equal(first.statusCode, 200);
  assert.deepEqual(first.body, { received: true });
  const dup = fakeRes();
  await handler(reqWith("sig_1"), dup as never);
  assert.equal(dup.statusCode, 200);
  assert.deepEqual(dup.body, { received: true });
  assert.equal(records.size, 1);
  assert.deepEqual(records.get("cs_wh_ctrl"), { transactionId: "cs_wh_ctrl", userId: "u9", userName: "Web User", userEmail: "web@example.com", amount: 5 });
});

test("A04 webhook: signature failures and malformed requests remain rejected", async () => {
  const badSig = fakeDeps({
    stripe: {
      checkout: { sessions: { create: async () => ({ id: "x" }), retrieve: async () => ({ id: "x" }) } },
      webhooks: { constructEvent: () => { throw new Error("bad signature"); } },
    },
  });
  const res1 = fakeRes();
  await createStripeWebhookHandler(badSig.deps)(reqWith("sig_bad"), res1 as never);
  assert.equal(res1.statusCode, 400);
  assert.deepEqual(res1.body, { success: false, message: "Invalid signature" });

  const { deps } = fakeDeps();
  const res2 = fakeRes();
  await createStripeWebhookHandler(deps)(reqWith(undefined), res2 as never);
  assert.equal(res2.statusCode, 400);
  const res3 = fakeRes();
  await createStripeWebhookHandler(deps)(reqWith("sig_1", { not: "a buffer" }), res3 as never);
  assert.equal(res3.statusCode, 400);
});

test("A04 webhook: unconfigured Stripe/webhook secret stays 503", async () => {
  const handler = createStripeWebhookHandler({ repo: fakeDeps().deps.repo, stripe: null, webhookSecret: "", clientUrl: "https://app.example.com" });
  const res = fakeRes();
  await handler(reqWith("sig_1"), res as never);
  assert.equal(res.statusCode, 503);
});
