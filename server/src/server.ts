import { createApp } from "./create-app.js";
import { closeDb, initDatabase } from "./config/database.js";
import { env } from "./config/env.js";

const app = createApp();
initDatabase().catch((e) => console.warn("[db] unavailable at boot:", e instanceof Error ? e.message : e));
const server = app.listen(env.port, () => console.log(`LifeLink server listening on :${env.port}`));

let shuttingDown = false;
async function shutdown(signal: string) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[server] ${signal} received, shutting down…`);
  server.close(async () => { await closeDb(); process.exit(0); });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
