import "dotenv/config";
import { z } from "zod";

const url = z.string().trim().url();
/** HTTP/HTTPS only (no other schemes such as ftp: or ws:). */
const httpUrl = url.refine((v) => /^https?:\/\//i.test(v), "must be an http:// or https:// URL");

/** Structural MongoDB URI check: scheme, credentials, host(s), ports — no values are logged. */
function isValidMongoUri(v: string): boolean {
  if (/\s/.test(v) || v.includes("<") || v.includes(">")) return false;
  const m = v.match(/^mongodb(\+srv)?:\/\/([^/?#]+)([/?#].*)?$/s);
  if (!m) return false;
  const srv = m[1] === "+srv";
  let hosts = m[2];
  const at = hosts.lastIndexOf("@");
  if (at > -1) {
    const userinfo = hosts.slice(0, at);
    if (!userinfo || userinfo.includes("USER")) return false;
    hosts = hosts.slice(at + 1);
  }
  if (!hosts) return false;
  const parts = hosts.split(",");
  if (srv && parts.length !== 1) return false;
  for (const part of parts) {
    const [host, port] = part.split(":");
    if (!/^[A-Za-z0-9.-]+$/.test(host)) return false;
    if (srv && (!host.includes(".") || port !== undefined)) return false;
    if (port !== undefined && (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535)) return false;
  }
  return true;
}
const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  MONGODB_URI: z.string().trim()
    .refine(isValidMongoUri, "must be a well-formed mongodb:// or mongodb+srv:// connection string")
    .optional(),
  MONGODB_DB_NAME: z.string().trim().min(1).max(64).default("lifelink"),
  BETTER_AUTH_JWKS_URL: httpUrl.default("http://localhost:3000/api/auth/jwks"),
  JWT_ISSUER: httpUrl.default("http://localhost:3000"),
  JWT_AUDIENCE: z.string().trim().min(1).default("lifelink-api"),
  CLIENT_URL: httpUrl.transform((v) => v.replace(/\/+$/, "")).default("http://localhost:3000"),
  SERVER_URL: url.optional(),
  IMGBB_API_KEY: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().trim().min(1).default("gemini-3.5-flash-lite"),
});

export interface ParsedEnv {
  env: {
    port: number; nodeEnv: string; mongoUri: string; dbName: string;
    jwksUrl: string; jwtIssuer: string; jwtAudience: string; clientUrl: string; serverUrl: string;
    imgbbKey: string; stripeSecret: string; stripeWebhookSecret: string; geminiKey: string; geminiModel: string;
  };
  warnings: string[];
}

/** Pure validation (no I/O, no secret values in errors/warnings — variable names only). */
export function parseEnv(raw: Record<string, string | undefined>): ParsedEnv {
  const pick = (k: string) => { const v = raw[k]?.trim(); return v ? v : undefined; };
  const warnings: string[] = [];

  // Placeholder credentials (e.g. copied from .env.example) are treated as "not configured"
  // and never reach external services. Warnings name variables only — never values.
  const isPlaceholderWord = (v: string) => /replace|placeholder/i.test(v);
  const webhookRaw = pick("STRIPE_WEBHOOK_SECRET");
  const isPlaceholderWebhook = !!webhookRaw && (!/^whsec_/.test(webhookRaw) || isPlaceholderWord(webhookRaw));
  if (isPlaceholderWebhook) warnings.push("STRIPE_WEBHOOK_SECRET is a placeholder; webhook verification is disabled");
  else if (!webhookRaw) warnings.push("STRIPE_WEBHOOK_SECRET is not set; webhook verification is disabled");

  const stripeRaw = pick("STRIPE_SECRET_KEY");
  const isPlaceholderStripe = !!stripeRaw && (!/^(sk|rk)_(live|test)_/.test(stripeRaw) || isPlaceholderWord(stripeRaw));
  if (isPlaceholderStripe) warnings.push("STRIPE_SECRET_KEY is a placeholder; Stripe features are disabled");

  const geminiRaw = pick("GEMINI_API_KEY");
  const isPlaceholderGemini = !!geminiRaw && (isPlaceholderWord(geminiRaw) || /example|your[-_]/i.test(geminiRaw));
  if (isPlaceholderGemini) warnings.push("GEMINI_API_KEY is a placeholder; AI chatbot is disabled");

  const parsed = schema.safeParse({
    PORT: pick("PORT"), NODE_ENV: pick("NODE_ENV"), MONGODB_URI: pick("MONGODB_URI"),
    MONGODB_DB_NAME: pick("MONGODB_DB_NAME"), BETTER_AUTH_JWKS_URL: pick("BETTER_AUTH_JWKS_URL"),
    JWT_ISSUER: pick("JWT_ISSUER"), JWT_AUDIENCE: pick("JWT_AUDIENCE"), CLIENT_URL: pick("CLIENT_URL"),
    SERVER_URL: pick("SERVER_URL"), IMGBB_API_KEY: pick("IMGBB_API_KEY"),
    STRIPE_SECRET_KEY: isPlaceholderStripe ? undefined : stripeRaw,
    STRIPE_WEBHOOK_SECRET: isPlaceholderWebhook ? undefined : webhookRaw,
    GEMINI_API_KEY: isPlaceholderGemini ? undefined : geminiRaw, GEMINI_MODEL: pick("GEMINI_MODEL"),
  });
  if (!parsed.success) {
    const detail = parsed.error.issues.map((i) => `${i.path.join(".") || "env"} (${i.message})`).join("; ");
    throw new Error(`Invalid environment configuration: ${detail}`);
  }
  const d = parsed.data;
  if (d.NODE_ENV === "production" && !d.MONGODB_URI) {
    throw new Error("Invalid environment configuration: MONGODB_URI (required in production)");
  }
  if (d.NODE_ENV === "production" && !/^https:\/\//i.test(d.BETTER_AUTH_JWKS_URL)) {
    throw new Error("Invalid environment configuration: BETTER_AUTH_JWKS_URL (must use https:// in production)");
  }
  if (!d.MONGODB_URI) warnings.push("MONGODB_URI is not set; database routes will return 503");
  for (const [name, val] of [["IMGBB_API_KEY", d.IMGBB_API_KEY], ["STRIPE_SECRET_KEY", d.STRIPE_SECRET_KEY], ["GEMINI_API_KEY", d.GEMINI_API_KEY]] as const) {
    // Placeholder values were already warned about above; avoid a duplicate "not set" warning.
    if (!val && name !== "STRIPE_SECRET_KEY" && name !== "GEMINI_API_KEY") warnings.push(`${name} is not set; related feature is disabled`);
    else if (!val && name === "STRIPE_SECRET_KEY" && !isPlaceholderStripe) warnings.push(`${name} is not set; related feature is disabled`);
    else if (!val && name === "GEMINI_API_KEY" && !isPlaceholderGemini) warnings.push(`${name} is not set; related feature is disabled`);
  }
  return {
    env: {
      port: d.PORT, nodeEnv: d.NODE_ENV, mongoUri: d.MONGODB_URI ?? "", dbName: d.MONGODB_DB_NAME,
      jwksUrl: d.BETTER_AUTH_JWKS_URL, jwtIssuer: d.JWT_ISSUER, jwtAudience: d.JWT_AUDIENCE,
      clientUrl: d.CLIENT_URL, serverUrl: d.SERVER_URL ?? "",
      imgbbKey: d.IMGBB_API_KEY ?? "", stripeSecret: d.STRIPE_SECRET_KEY ?? "",
      stripeWebhookSecret: d.STRIPE_WEBHOOK_SECRET ?? "", geminiKey: d.GEMINI_API_KEY ?? "", geminiModel: d.GEMINI_MODEL,
    },
    warnings,
  };
}

const { env: parsedEnv, warnings } = parseEnv(process.env);
for (const w of warnings) console.warn(`[config] ${w}`);
export const env = parsedEnv;
export const missingDb = !env.mongoUri;
