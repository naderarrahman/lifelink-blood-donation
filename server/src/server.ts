import { createApp } from "./app.js";
import { ensureIndexes, getDb } from "./config/database.js";
import { env } from "./config/env.js";

const app = createApp();
getDb().then((db) => ensureIndexes(db)).catch((e) => console.warn("[db] unavailable at boot:", e instanceof Error ? e.message : e));
app.listen(env.port, () => console.log(`LifeLink server listening on :${env.port}`));
