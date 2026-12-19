import cors from "cors";
import express from "express";
import { getDb } from "./config/database.js";
import { env } from "./config/env.js";
import { chatbotRouter } from "./modules/chatbot/chatbot.routes.js";
import { contactRouter } from "./modules/contact/contact.routes.js";
import { donorSearchRouter } from "./modules/donor-search/donor-search.routes.js";
import { requestsRouter } from "./modules/donation-requests/requests.routes.js";
import { fundingRouter } from "./modules/funding/funding.routes.js";
import { webhookHandler } from "./modules/funding/funding.controller.js";
import { usersRouter } from "./modules/users/users.routes.js";
import { asyncH, errorHandler, ok, requestLogger } from "./middleware/index.js";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(requestLogger());
  app.use(cors({ origin: env.clientUrl, credentials: true, methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"] }));
  // Webhook needs the raw body — must precede express.json()
  app.post("/api/webhooks/stripe", express.raw({ type: "application/json", limit: "1mb" }), webhookHandler);
  app.use(express.json({ limit: "1mb" }));

  const api = express.Router();
  api.get("/health", asyncH(async (_req, res) => {
    let db = "not_configured";
    try { const d = await getDb(); await d.admin().ping(); db = "connected"; } catch { db = "unavailable"; }
    ok(res, { status: "ok", db, stripe: !!env.stripeSecret, gemini: !!env.geminiKey, time: new Date().toISOString() });
  }));
  api.use(contactRouter, chatbotRouter, donorSearchRouter, usersRouter, requestsRouter, fundingRouter);
  app.use("/api", api);

  app.get("/", (_req, res) => res.json({ success: true, data: { name: "LifeLink API", health: "/api/health" } }));
  app.use((_req, res) => res.status(404).json({ success: false, message: "Route not found" }));
  app.use(errorHandler);
  return app;
}
