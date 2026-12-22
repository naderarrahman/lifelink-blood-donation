import type { Request, Response } from "express";
import { createApp } from "../src/create-app.js";
import { initDatabase } from "../src/config/database.js";

const app = createApp();

/**
 * Vercel serverless entry. Initializes DB indexes before delegating so cold
 * starts never serve index-dependent queries against an unindexed database.
 * Initialization is memoized (shared with getDb()), failures are logged by
 * error name only and the request continues — DB-dependent routes then fail
 * visibly with 503 via getDb()'s retry path instead of a blanket outage.
 */
export default async function handler(req: Request, res: Response) {
  try {
    await initDatabase();
  } catch (e) {
    console.error("[db] initialization failed:", e instanceof Error ? e.name : "unknown error");
  }
  return app(req, res);
}
