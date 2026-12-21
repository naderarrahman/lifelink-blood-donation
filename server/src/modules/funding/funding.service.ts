import Stripe from "stripe";
import { env } from "../../config/env.js";
import { ApiError, checkoutSchema, parse } from "../../shared/domain.js";
import * as defaultRepo from "./funding.repository.js";

export type FundingRepository = typeof defaultRepo;
export interface ActorIdentity { userId: string; name: string; email: string }

export interface StripeCheckoutSessionLike {
  id: string; url?: string | null; payment_status?: string | null;
  amount_total?: number | null; metadata?: Record<string, string> | null;
}
export interface StripeEventLike {
  type: string;
  data: { object: StripeCheckoutSessionLike };
}
/** Structural subset of the Stripe SDK used by this module (enables stubbed tests). */
export interface StripeLike {
  checkout: {
    sessions: {
      create(params: Record<string, unknown>): Promise<StripeCheckoutSessionLike>;
      retrieve(id: string): Promise<StripeCheckoutSessionLike>;
    };
  };
  webhooks: {
    constructEvent(payload: Buffer | string, signature: string, secret: string): StripeEventLike;
  };
}

export interface FundingDeps {
  repo: FundingRepository;
  stripe: StripeLike | null;
  webhookSecret: string;
  clientUrl: string;
}

const realStripe = env.stripeSecret ? (new Stripe(env.stripeSecret) as unknown as StripeLike) : null;
export const defaultDeps: FundingDeps = {
  repo: defaultRepo,
  stripe: realStripe,
  webhookSecret: env.stripeWebhookSecret,
  clientUrl: env.clientUrl,
};

function stripeOr503(deps: FundingDeps): StripeLike {
  if (!deps.stripe) throw new ApiError(503, "Stripe is not configured (STRIPE_SECRET_KEY missing)");
  return deps.stripe;
}

export function buildCheckoutParams(amount: number, actor: ActorIdentity, clientUrl: string): Record<string, unknown> {
  return {
    mode: "payment",
    line_items: [{ price_data: { currency: "usd", unit_amount: Math.round(amount * 100), product_data: { name: "LifeLink Blood Donation Fund" } }, quantity: 1 }],
    success_url: `${clientUrl}/funding?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${clientUrl}/funding?payment=cancelled`,
    metadata: { userId: actor.userId, userName: actor.name, userEmail: actor.email },
    // Prefill hosted Checkout with the authenticated account email (server-resolved; never from the request body).
    ...(actor.email ? { customer_email: actor.email } : {}),
  };
}

export async function listFundings(deps: FundingDeps = defaultDeps) {
  return deps.repo.listPaidFundings();
}

export async function createCheckout(actor: ActorIdentity, rawBody: unknown, deps: FundingDeps = defaultDeps) {
  const { amount } = parse(checkoutSchema, rawBody ?? {});
  const stripe = stripeOr503(deps);
  const session = await stripe.checkout.sessions.create(buildCheckoutParams(amount, actor, deps.clientUrl));
  return { url: session.url, sessionId: session.id };
}

export async function verifyCheckout(actor: ActorIdentity, rawBody: unknown, deps: FundingDeps = defaultDeps) {
  const sessionId = String((rawBody as { sessionId?: unknown } | null)?.sessionId ?? "");
  if (!sessionId) throw new ApiError(400, "sessionId required");
  const stripe = stripeOr503(deps);
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.metadata?.userId !== actor.userId) throw new ApiError(403, "Session does not belong to you");
  if (session.payment_status !== "paid") throw new ApiError(402, "Payment not completed");
  const amount = (session.amount_total ?? 0) / 100;
  await deps.repo.upsertFunding({
    transactionId: session.id, userId: actor.userId, userName: actor.name, userEmail: actor.email, amount,
  });
  return { verified: true, amount };
}

/** Maps a verified Stripe event to a funding record; only paid completed checkouts are recorded. */
export async function handleStripeEvent(event: StripeEventLike, deps: FundingDeps = defaultDeps): Promise<void> {
  if (event.type !== "checkout.session.completed") return;
  const s = event.data.object;
  if (s.payment_status !== "paid" || !s.metadata?.userId) return;
  await deps.repo.upsertFunding({
    transactionId: s.id, userId: s.metadata.userId,
    userName: s.metadata.userName ?? "Supporter", userEmail: s.metadata.userEmail ?? "",
    amount: (s.amount_total ?? 0) / 100,
  });
}
