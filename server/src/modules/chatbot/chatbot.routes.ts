import { Router } from "express";
import { env } from "../../config/env.js";
import { ApiError, chatSchema, parse } from "../../shared/domain.js";
import { asyncH, ok, optionalAuth, rateLimit } from "../../middleware/index.js";

export const chatbotRouter = Router();

const SYSTEM = `You are LifeLink's blood-donation education assistant. Answer only about blood donation: eligibility, preparation, the donation process, and aftercare. Be clear, supportive and concise. Never diagnose, never give personal medical advice, and always remind the user to consult a healthcare professional for personal medical questions. If asked about something else, gently redirect to blood donation topics.`;

chatbotRouter.post("/chatbot", optionalAuth, rateLimit(20, 60_000, (r) => r.userId ?? (r.ip ?? "ip")), asyncH(async (req, res) => {
  const body = parse(chatSchema, req.body ?? {});
  if (!env.geminiKey) throw new ApiError(503, "AI chatbot is not configured (GEMINI_API_KEY missing)");
  const contents = [
    ...((body.history ?? []).map((h) => ({ role: h.role === "assistant" ? "model" : "user", parts: [{ text: h.text }] }))),
    { role: "user", parts: [{ text: body.message }] },
  ];
  const model = env.geminiModel;
  let r: Response;
  try {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": env.geminiKey },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents, generationConfig: { maxOutputTokens: 600, temperature: 0.4 } }),
      signal: AbortSignal.timeout(30_000),
    });
  } catch { throw new ApiError(502, "AI service is unavailable, please try again shortly"); }
  if (!r.ok) {
    const status = r.status === 429 ? 429 : 502;
    throw new ApiError(status, r.status === 429 ? "AI quota reached, please try again later" : "AI service error, please try again shortly");
  }
  const data = await r.json().catch(() => null);
  const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("").trim();
  if (!text) throw new ApiError(502, "AI returned an empty response");
  ok(res, { reply: text, disclaimer: "General information only — consult a healthcare professional for personal medical advice." });
}));
