import assert from "node:assert/strict";
import { test } from "node:test";
import { parseEnv } from "./env.js";

test("dev defaults: app boots without Mongo or secrets, warnings name variables only", () => {
  const { env, warnings } = parseEnv({});
  assert.equal(env.port, 5000);
  assert.equal(env.dbName, "lifelink");
  assert.equal(env.mongoUri, "");
  assert.equal(env.geminiModel, "gemini-3.5-flash-lite");
  assert.ok(warnings.some((w) => w.includes("MONGODB_URI")));
  assert.ok(!warnings.join(" ").includes("mongodb"));
});

test("placeholder webhook secret is treated as not configured, never valid", () => {
  const { env, warnings } = parseEnv({ STRIPE_WEBHOOK_SECRET: "whsec_replace_after_stripe_listen" });
  assert.equal(env.stripeWebhookSecret, "");
  assert.ok(warnings.some((w) => w.includes("placeholder")));
  const real = parseEnv({ STRIPE_WEBHOOK_SECRET: "whsec_examplevalue123" });
  assert.equal(real.env.stripeWebhookSecret, "whsec_examplevalue123");
});

test("malformed values fail with variable names, without leaking values", () => {
  assert.throws(() => parseEnv({ PORT: "99999" }), /PORT/);
  assert.throws(() => parseEnv({ BETTER_AUTH_JWKS_URL: "not-a-url" }), /BETTER_AUTH_JWKS_URL/);
  assert.throws(() => parseEnv({ MONGODB_URI: "postgres://u:p@h/db" }), (e: Error) => /MONGODB_URI/.test(e.message) && !e.message.includes("u:p@h"));
  assert.throws(() => parseEnv({ CLIENT_URL: "://bad" }), /CLIENT_URL/);
});

test("production requires MONGODB_URI; development does not", () => {
  assert.throws(() => parseEnv({ NODE_ENV: "production", BETTER_AUTH_JWKS_URL: "https://auth.example.com/api/auth/jwks" }), /MONGODB_URI.*production/);
  const ok = parseEnv({ NODE_ENV: "production", BETTER_AUTH_JWKS_URL: "https://auth.example.com/api/auth/jwks", MONGODB_URI: "mongodb://localhost:27017/lifelink" });
  assert.equal(ok.env.nodeEnv, "production");
});

test("obviously malformed MongoDB URIs are rejected; well-formed ones pass", () => {
  const bad = [
    "mongodb://", "mongodb://localhost:abc/db", "mongodb://local host/db",
    "mongodb+srv://localhost/db", "mongodb+srv://cluster.example.com:27017/db",
    "mongodb://<username>:<password>@host.example.com/db", "mongodb://USER:PASSWORD@host.example.com/db",
    "mongodb://user:pass@/db", "mysql://localhost/db",
  ];
  for (const uri of bad) assert.throws(() => parseEnv({ MONGODB_URI: uri }), /MONGODB_URI/, uri);
  const good = [
    "mongodb://localhost:27017/lifelink",
    "mongodb://user:pass@db1.example.com:27017,db2.example.com:27017/app?replicaSet=rs0",
    "mongodb+srv://user:pass@cluster0.example.net/lifelink?retryWrites=true&w=majority",
    "mongodb://localhost/lifelink",
  ];
  for (const uri of good) assert.equal(parseEnv({ MONGODB_URI: uri }).env.mongoUri, uri);
});

test("JWKS/issuer/client URLs must be http(s); JWKS must be https in production", () => {
  assert.throws(() => parseEnv({ BETTER_AUTH_JWKS_URL: "ftp://auth.example.com/jwks" }), /BETTER_AUTH_JWKS_URL/);
  assert.throws(() => parseEnv({ JWT_ISSUER: "ws://auth.example.com" }), /JWT_ISSUER/);
  assert.throws(() => parseEnv({ CLIENT_URL: "ftp://app.example.com" }), /CLIENT_URL/);
  assert.equal(parseEnv({ BETTER_AUTH_JWKS_URL: "http://localhost:3000/api/auth/jwks" }).env.jwksUrl.startsWith("http://"), true);
  assert.throws(
    () => parseEnv({ NODE_ENV: "production", MONGODB_URI: "mongodb://localhost:27017/lifelink", BETTER_AUTH_JWKS_URL: "http://localhost:3000/api/auth/jwks" }),
    /BETTER_AUTH_JWKS_URL.*https/,
  );
  const prod = parseEnv({ NODE_ENV: "production", MONGODB_URI: "mongodb://localhost:27017/lifelink", BETTER_AUTH_JWKS_URL: "https://auth.example.com/api/auth/jwks" });
  assert.ok(prod.env.jwksUrl.startsWith("https://"));
});

test("A04 placeholder Stripe secret key is treated as not configured and never sent to Stripe", () => {
  const { env, warnings } = parseEnv({ STRIPE_SECRET_KEY: "sk_test_replace_me" });
  assert.equal(env.stripeSecret, "");
  assert.ok(warnings.some((w) => w.includes("STRIPE_SECRET_KEY") && w.includes("placeholder")));
  assert.ok(!warnings.join(" ").includes("sk_test_replace_me"));

  const garbage = parseEnv({ STRIPE_SECRET_KEY: "not-a-stripe-key" });
  assert.equal(garbage.env.stripeSecret, "");

  const real = parseEnv({ STRIPE_SECRET_KEY: "sk_test_unit_test_fixture" });
  assert.equal(real.env.stripeSecret, "sk_test_unit_test_fixture");

  const live = parseEnv({ STRIPE_SECRET_KEY: "sk_live_unit_test_fixture" });
  assert.equal(live.env.stripeSecret, "sk_live_unit_test_fixture");
});

test("A04 placeholder Gemini key is treated as not configured; valid-format keys are preserved", () => {
  const { env, warnings } = parseEnv({ GEMINI_API_KEY: "replace-with-gemini-key" });
  assert.equal(env.geminiKey, "");
  assert.ok(warnings.some((w) => w.includes("GEMINI_API_KEY") && w.includes("placeholder")));
  assert.ok(!warnings.join(" ").includes("replace-with-gemini-key"));
  const real = parseEnv({ GEMINI_API_KEY: "AIzaSyDUMMYVALUE1234567890abcdEF" });
  assert.equal(real.env.geminiKey, "AIzaSyDUMMYVALUE1234567890abcdEF");
});

test("CLIENT_URL trailing slash is normalized; provided values are preserved", () => {
  const { env } = parseEnv({ CLIENT_URL: "https://app.example.com/", JWT_AUDIENCE: "custom-aud", GEMINI_MODEL: "gemini-3.5-flash-lite" });
  assert.equal(env.clientUrl, "https://app.example.com");
  assert.equal(env.jwtAudience, "custom-aud");
});