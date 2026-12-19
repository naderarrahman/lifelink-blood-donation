import type { Request, Response } from "express";
import { ok } from "../../middleware/index.js";
import * as fundingService from "./funding.service.js";
import { defaultDeps } from "./funding.service.js";
import type { ActorIdentity } from "./funding.service.js";

const actorOf = (req: Request): ActorIdentity => ({
  userId: req.userId!, name: req.authUser!.name, email: req.authUser!.email,
});

export async function getFundings(_req: Request, res: Response) {
  return ok(res, await fundingService.listFundings());
}

export async function createCheckout(req: Request, res: Response) {
  return ok(res, await fundingService.createCheckout(actorOf(req), req.body ?? {}), 201);
}

export async function verifyCheckout(req: Request, res: Response) {
  return ok(res, await fundingService.verifyCheckout(actorOf(req), req.body ?? {}));
}

/** Stripe webhook — raw body required; registered in app.ts before express.json(). */
export async function stripeWebhook(req: Request, res: Response) {
  try {
    const deps = defaultDeps;
    if (!deps.stripe) return res.status(503).json({ success: false, message: "Stripe not configured" });
    if (!deps.webhookSecret) return res.status(503).json({ success: false, message: "Webhook secret not configured" });
    const sigHeader = req.headers["stripe-signature"];
    const sig = Array.isArray(sigHeader) ? sigHeader[0] : sigHeader;
    if (!sig || !Buffer.isBuffer(req.body)) return res.status(400).json({ success: false, message: "Invalid webhook request" });
    let event;
    try { event = deps.stripe.webhooks.constructEvent(req.body, sig, deps.webhookSecret); }
    catch { return res.status(400).json({ success: false, message: "Invalid signature" }); }
    await fundingService.handleStripeEvent(event, deps)
      .catch((e) => console.error("[webhook upsert]", e instanceof Error ? e.message : e));
    res.json({ received: true });
  } catch (e) {
    console.error("[webhook]", e instanceof Error ? e.message : e);
    res.status(500).json({ success: false });
  }
}
export const webhookHandler = stripeWebhook;
