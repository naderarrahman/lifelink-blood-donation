import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../../shared/domain.js";
import type { FundingRepository, StripeEventLike, StripeLike } from "./funding.service.js";
import type { FundingUpsertData } from "./funding.repository.js";
import { buildCheckoutParams, createCheckout, handleStripeEvent, listFundings, verifyCheckout } from "./funding.service.js";
import * as realRepo from "./funding.repository.js";

const actor = { userId: "u1", name: "Donor One", email: "donor@example.com" };
const isErr = (status: number, message?: string) => (e: unknown) =>
  e instanceof ApiError && e.status === status && (message === undefined || e.message === message);

function fakeRepo(over: Partial<FundingRepository> = {}) {
  const upserts: FundingUpsertData[] = [];
  const repo: FundingRepository = {
    toFundingListItem: (d) => realRepo.toFundingListItem(d),
    listPaidFundings: async () => ({ items: [{ id: "f1", userName: "Donor One", amount: 25, currency: "usd", date: "2026-01-01", transactionId: "cs_1" }], total: 25 }),
    upsertFunding: async (d) => { upserts.push(d); },
    ...over,
  };
  return { repo, upserts };
}
function fakeStripe(session: Record<string, unknown> = {}) {
  const calls: { create?: Record<string, unknown>; retrieveId?: string } = {};
  const stripe: StripeLike = {
    checkout: { sessions: {
      create: async (params) => { calls.create = params; return { id: "cs_test_1", url: "https://checkout.stripe.test/pay" }; },
      retrieve: async (id) => { calls.retrieveId = id; return { id, ...session } as never; },
    } },
    webhooks: { constructEvent: () => { throw new Error("unused in service tests"); } },
  };
  return { stripe, calls };
}
const deps = (repo: FundingRepository, stripe: StripeLike | null) => ({
  repo, stripe, webhookSecret: "whsec_test", clientUrl: "https://app.example.com",
});

test("checkout params: USD cents conversion, URLs, product name and metadata shape", async () => {
  const p = buildCheckoutParams(19.99, actor, "https://app.example.com");
  assert.equal(p.mode, "payment");
  const item = (p.line_items as unknown as Record<string, unknown>[])[0].price_data as Record<string, unknown>;
  const product = item.product_data as Record<string, unknown>;
  assert.equal(item.currency, "usd");
  assert.equal(item.unit_amount, 1999);
  assert.equal(product.name, "LifeLink Blood Donation Fund");
  assert.equal(p.success_url, "https://app.example.com/funding?payment=success&session_id={CHECKOUT_SESSION_ID}");
  assert.equal(p.cancel_url, "https://app.example.com/funding?payment=cancelled");
  assert.deepEqual(p.metadata, { userId: "u1", userName: "Donor One", userEmail: "donor@example.com" });
  // Email prefill comes from the authenticated actor only — no customer/customer_creation objects are created.
  assert.equal(p.customer_email, "donor@example.com");
  assert.ok(!("customer" in p) && !("customer_creation" in p));

  const { repo } = fakeRepo();
  const { stripe, calls } = fakeStripe();
  const out = await createCheckout(actor, { amount: 10 }, deps(repo, stripe));
  assert.deepEqual(out, { url: "https://checkout.stripe.test/pay", sessionId: "cs_test_1" });
  assert.equal((((calls.create!.line_items as unknown as Record<string, unknown>[])[0].price_data as Record<string, unknown>).unit_amount), 1000);
  assert.equal(calls.create!.customer_email, "donor@example.com");
});

test("checkout params: empty actor email omits customer_email entirely; metadata unchanged", () => {
  const p = buildCheckoutParams(10, { ...actor, email: "" }, "https://app.example.com");
  assert.ok(!("customer_email" in p));
  assert.deepEqual(p.metadata, { userId: "u1", userName: "Donor One", userEmail: "" });
  assert.equal(p.mode, "payment");
  assert.equal(p.success_url, "https://app.example.com/funding?payment=success&session_id={CHECKOUT_SESSION_ID}");
  assert.equal(p.cancel_url, "https://app.example.com/funding?payment=cancelled");
});

test("checkout rejects invalid amounts and unconfigured Stripe", async () => {
  const { repo } = fakeRepo();
  const { stripe } = fakeStripe();
  await assert.rejects(createCheckout(actor, { amount: 0 }, deps(repo, stripe)), isErr(400));
  await assert.rejects(createCheckout(actor, {}, deps(repo, stripe)), isErr(400));
  await assert.rejects(createCheckout(actor, { amount: 5 }, deps(repo, null)), isErr(503, "Stripe is not configured (STRIPE_SECRET_KEY missing)"));
});

test("verify: missing sessionId 400, foreign session 403, unpaid 402", async () => {
  const { repo, upserts } = fakeRepo();
  const foreign = fakeStripe({ payment_status: "paid", amount_total: 1000, metadata: { userId: "someone-else" } });
  await assert.rejects(verifyCheckout(actor, {}, deps(repo, foreign.stripe)), isErr(400, "sessionId required"));
  await assert.rejects(verifyCheckout(actor, { sessionId: "cs_foreign" }, deps(repo, foreign.stripe)), isErr(403, "Session does not belong to you"));
  const unpaid = fakeStripe({ payment_status: "unpaid", amount_total: 1000, metadata: { userId: "u1" } });
  await assert.rejects(verifyCheckout(actor, { sessionId: "cs_unpaid" }, deps(repo, unpaid.stripe)), isErr(402, "Payment not completed"));
  assert.equal(upserts.length, 0);
});

test("verify: paid session records Stripe-derived amount; repeats reuse the same transaction ID", async () => {
  const { repo, upserts } = fakeRepo();
  const { stripe } = fakeStripe({ payment_status: "paid", amount_total: 2500, metadata: { userId: "u1" } });
  const first = await verifyCheckout(actor, { sessionId: "cs_paid" }, deps(repo, stripe));
  assert.deepEqual(first, { verified: true, amount: 25 });
  const second = await verifyCheckout(actor, { sessionId: "cs_paid" }, deps(repo, stripe));
  assert.deepEqual(second, { verified: true, amount: 25 });
  assert.equal(upserts.length, 2);
  assert.equal(upserts[0].transactionId, "cs_paid");
  assert.equal(upserts[1].transactionId, "cs_paid"); // repository $setOnInsert keeps this idempotent
  assert.deepEqual(upserts[0], { transactionId: "cs_paid", userId: "u1", userName: "Donor One", userEmail: "donor@example.com", amount: 25 });
});

test("verify: unconfigured Stripe -> 503", async () => {
  const { repo } = fakeRepo();
  await assert.rejects(verifyCheckout(actor, { sessionId: "cs_x" }, deps(repo, null)), isErr(503));
});

const paidEvent = (over: Partial<StripeEventLike["data"]["object"]> = {}, type = "checkout.session.completed"): StripeEventLike => ({
  type,
  data: { object: { id: "cs_wh_1", payment_status: "paid", amount_total: 1234, metadata: { userId: "u9", userName: "Web User", userEmail: "web@example.com" }, ...over } },
});

test("webhook event mapping: filters non-completed/unpaid/metadata-less events, records paid with fallbacks", async () => {
  const { repo, upserts } = fakeRepo();
  const d = deps(repo, fakeStripe().stripe);
  await handleStripeEvent(paidEvent({}, "payment_intent.succeeded"), d);
  await handleStripeEvent(paidEvent({ payment_status: "unpaid" }), d);
  await handleStripeEvent(paidEvent({ metadata: { userName: "No Id" } }), d);
  assert.equal(upserts.length, 0);
  await handleStripeEvent(paidEvent(), d);
  assert.deepEqual(upserts[0], { transactionId: "cs_wh_1", userId: "u9", userName: "Web User", userEmail: "web@example.com", amount: 12.34 });
  await handleStripeEvent(paidEvent({ id: "cs_wh_2", metadata: { userId: "u10" } }), d);
  assert.deepEqual(upserts[1], { transactionId: "cs_wh_2", userId: "u10", userName: "Supporter", userEmail: "", amount: 12.34 });
});

test("funding list delegates to repository paid-only listing with mapped shape preserved", async () => {
  const { repo } = fakeRepo();
  const out = await listFundings(deps(repo, null));
  assert.deepEqual(out, { items: [{ id: "f1", userName: "Donor One", amount: 25, currency: "usd", date: "2026-01-01", transactionId: "cs_1" }], total: 25 });
  assert.equal(typeof realRepo.listPaidFundings, "function");
});

test("F09-01/S2: repository list mapper never exposes payer email or internal fields", () => {
  const item = realRepo.toFundingListItem({
    _id: "64b64c2f4f1a2b3c4d5e6f70" as never, userName: "Donor One", userEmail: "donor@example.com",
    userId: "u1", amount: 25, currency: "usd", date: "2026-01-01", transactionId: "cs_1", status: "paid", provider: "stripe",
  } as unknown as Record<string, unknown>);
  assert.deepEqual(Object.keys(item).sort(), ["amount", "currency", "date", "id", "transactionId", "userName"]);
  assert.ok(!("userEmail" in item) && !("userId" in item));
  assert.ok(!JSON.stringify(item).includes("donor@example.com"));
});

test("F09-03/S3: list result carries the server-side total alongside the limited items", async () => {
  // Repository total comes from the paid-only $sum aggregation (dashboard-stats pattern);
  // the service must pass {items,total} through unchanged even when items are capped.
  const { repo } = fakeRepo({
    listPaidFundings: async () => ({ items: [{ id: "f1", userName: "Donor One", amount: 25, currency: "usd", date: "2026-01-01", transactionId: "cs_1" }], total: 12345.5 }),
  });
  const out = await listFundings(deps(repo, null));
  assert.equal(out.total, 12345.5);
  assert.equal(out.items.length, 1);
});
