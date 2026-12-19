import assert from "node:assert/strict";
import { test } from "node:test";
import Stripe from "stripe";
import { canTransition, chatSchema, contactSchema, createRequestSchema, parse, profileSchema } from "./shared/domain.js";

test("volunteer only pending->inprogress->done", () => {
  assert.equal(canTransition("volunteer", false, "pending", "inprogress"), true);
  assert.equal(canTransition("volunteer", false, "inprogress", "done"), true);
  assert.equal(canTransition("volunteer", false, "inprogress", "canceled"), false);
  assert.equal(canTransition("volunteer", false, "pending", "done"), false);
});
test("donor owner inprogress->done/canceled only; admin broad", () => {
  assert.equal(canTransition("donor", true, "inprogress", "done"), true);
  assert.equal(canTransition("donor", true, "pending", "inprogress"), false);
  assert.equal(canTransition("donor", false, "inprogress", "done"), false);
  assert.equal(canTransition("admin", false, "pending", "canceled"), true);
  assert.equal(canTransition("admin", false, "done", "pending"), false);
});
test("create schema rejects bad blood group / short message", () => {
  assert.throws(() => parse(createRequestSchema, { recipientName: "Xy", recipientDistrict: "Dhaka", recipientUpazila: "Mirpur", hospitalName: "Hosp", fullAddress: "Road 1", bloodGroup: "Z+", donationDate: "2026-01-01", donationTime: "10:00", requestMessage: "short" }));
  assert.equal(parse(createRequestSchema, { recipientName: "Xy", recipientDistrict: "Dhaka", recipientUpazila: "Mirpur", hospitalName: "Hosp", fullAddress: "Road 1", bloodGroup: "O+", donationDate: "2026-01-01", donationTime: "10:00", requestMessage: "I really need blood please help" }).bloodGroup, "O+");
});
test("profile schema is strict (no role/status/email escalation)", () => {
  assert.throws(() => parse(profileSchema, { role: "admin" }));
  assert.throws(() => parse(profileSchema, { email: "a@b.com" }));
  assert.equal(parse(profileSchema, { name: "New Name" }).name, "New Name");
});
test("contact + chat validation", () => {
  assert.throws(() => parse(contactSchema, { name: "A", email: "nope", message: "hi" }));
  assert.equal(parse(chatSchema, { message: "Can I donate?" }).message, "Can I donate?");
});
test("stripe webhook signature verification accepts valid, rejects tampered", () => {
  const secret = "whsec_test_secret";
  const stripe = new Stripe("sk_test_dummy");
  const payload = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
  assert.equal(stripe.webhooks.constructEvent(payload, header, secret).id, "evt_1");
  assert.throws(() => stripe.webhooks.constructEvent(payload + " ", header, secret));
});
