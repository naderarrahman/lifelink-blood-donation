import { Router, type Request, type Response } from "express";
import Stripe from "stripe";
import { env } from "../../config/env.js";
import { getDb } from "../../config/database.js";
import { ApiError, checkoutSchema, parse } from "../../shared/domain.js";
import { asyncH, ok, requireActive, requireAuth } from "../../middleware/index.js";

export const stripe = env.stripeSecret ? new Stripe(env.stripeSecret) : null;
const stripeOr503 = () => { if (!stripe) throw new ApiError(503, "Stripe is not configured (STRIPE_SECRET_KEY missing)"); return stripe; };

async function upsertFunding(data: { transactionId: string; userId: string; userName: string; userEmail: string; amount: number }) {
  const db = await getDb();
  await db.collection("fundings").updateOne(
    { transactionId: data.transactionId },
    { $setOnInsert: { ...data, currency: "usd", provider: "stripe", status: "paid", date: new Date(), createdAt: new Date() } },
    { upsert: true });
}

export const fundingRouter = Router();
fundingRouter.get("/funding", requireAuth, asyncH(async (_req, res) => {
  const db = await getDb();
  const docs = await db.collection("fundings").find({ status: "paid" }).sort({ date: -1 }).limit(200).toArray();
  ok(res, docs.map((d: any) => ({ id: String(d._id), userName: d.userName, userEmail: d.userEmail, amount: d.amount, currency: d.currency, date: d.date, transactionId: d.transactionId })));
}));

fundingRouter.post("/funding/checkout", requireAuth, requireActive, asyncH(async (req, res) => {
  const { amount } = parse(checkoutSchema, req.body ?? {});
  const s = stripeOr503();
  const session = await s.checkout.sessions.create({
    mode: "payment",
    line_items: [{ price_data: { currency: "usd", unit_amount: Math.round(amount * 100), product_data: { name: "LifeLink Blood Donation Fund" } }, quantity: 1 }],
    success_url: `${env.clientUrl}/funding?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.clientUrl}/funding?payment=cancelled`,
    metadata: { userId: req.userId!, userName: req.authUser!.name, userEmail: req.authUser!.email },
  });
  ok(res, { url: session.url, sessionId: session.id }, 201);
}));

/** Idempotent fallback verification after redirect (webhook may lag). */
fundingRouter.post("/funding/verify", requireAuth, requireActive, asyncH(async (req, res) => {
  const sessionId = String((req.body as any)?.sessionId ?? "");
  if (!sessionId) throw new ApiError(400, "sessionId required");
  const s = stripeOr503();
  const session = await s.checkout.sessions.retrieve(sessionId);
  if (session.metadata?.userId !== req.userId) throw new ApiError(403, "Session does not belong to you");
  if (session.payment_status !== "paid") throw new ApiError(402, "Payment not completed");
  const amount = (session.amount_total ?? 0) / 100;
  await upsertFunding({ transactionId: session.id, userId: req.userId!, userName: req.authUser!.name, userEmail: req.authUser!.email, amount });
  ok(res, { verified: true, amount });
}));

/** Stripe webhook — raw body required; registered before express.json(). */
export async function stripeWebhook(req: Request, res: Response) {
  try {
    if (!stripe) return res.status(503).json({ success: false, message: "Stripe not configured" });
    if (!env.stripeWebhookSecret) return res.status(503).json({ success: false, message: "Webhook secret not configured" });
    const sig = req.headers["stripe-signature"];
    if (!sig || !Buffer.isBuffer(req.body)) return res.status(400).json({ success: false, message: "Invalid webhook request" });
    let event: Stripe.Event;
    try { event = stripe.webhooks.constructEvent(req.body, sig, env.stripeWebhookSecret); }
    catch { return res.status(400).json({ success: false, message: "Invalid signature" }); }
    if (event.type === "checkout.session.completed") {
      const s = event.data.object as Stripe.Checkout.Session;
      if (s.payment_status === "paid" && s.metadata?.userId) {
        await upsertFunding({
          transactionId: s.id, userId: s.metadata.userId,
          userName: s.metadata.userName ?? "Supporter", userEmail: s.metadata.userEmail ?? "",
          amount: (s.amount_total ?? 0) / 100,
        }).catch((e) => console.error("[webhook upsert]", e instanceof Error ? e.message : e));
      }
    }
    res.json({ received: true });
  } catch (e) { console.error("[webhook]", e instanceof Error ? e.message : e); res.status(500).json({ success: false }); }
}
export const webhookHandler = stripeWebhook;
