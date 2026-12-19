import "dotenv/config";
const req = (k: string, d = "") => process.env[k]?.trim() || d;
export const env = {
  port: Number(req("PORT", "5000")) || 5000,
  nodeEnv: req("NODE_ENV", "development"),
  mongoUri: req("MONGODB_URI"),
  dbName: req("MONGODB_DB_NAME", "lifelink"),
  jwksUrl: req("BETTER_AUTH_JWKS_URL", "http://localhost:3000/api/auth/jwks"),
  jwtIssuer: req("JWT_ISSUER", "http://localhost:3000"),
  jwtAudience: req("JWT_AUDIENCE", "lifelink-api"),
  imgbbKey: req("IMGBB_API_KEY"),
  stripeSecret: req("STRIPE_SECRET_KEY"),
  stripeWebhookSecret: req("STRIPE_WEBHOOK_SECRET"),
  geminiKey: req("GEMINI_API_KEY"),
  geminiModel: req("GEMINI_MODEL", "gemini-3.5-flash-lite"),
  clientUrl: req("CLIENT_URL", "http://localhost:3000").replace(/\/$/, ""),
};
export const missingDb = !env.mongoUri;
