import { env } from "../../config/env.js";
import { ApiError } from "../../shared/domain.js";

export interface ChatMessageInput { message: string; history?: { role: "user" | "assistant"; text: string }[] }
export interface FetchReplyLike { ok: boolean; status: number; json(): Promise<unknown> }
export interface FetchInitLike { method: string; headers: Record<string, string>; body: string; signal: AbortSignal }
export type FetchFn = (url: string, init: FetchInitLike) => Promise<FetchReplyLike>;

export interface ChatbotDeps {
  apiKey: string;
  model: string;
  fetchFn: FetchFn;
}

export const SYSTEM_PROMPT = `You are LifeLink's blood-donation education assistant. Answer only about blood donation: eligibility, preparation, the donation process, and aftercare. Be clear, supportive and concise. Never diagnose, never give personal medical advice, and always remind the user to consult a healthcare professional for personal medical questions. If asked about something else, gently redirect to blood donation topics.`;
export const DISCLAIMER = "General information only — consult a healthcare professional for personal medical advice.";

export const defaultDeps: ChatbotDeps = {
  apiKey: env.geminiKey,
  model: env.geminiModel,
  fetchFn: (url, init) => fetch(url, init),
};

export function buildGeminiContents(body: ChatMessageInput) {
  return [
    ...((body.history ?? []).map((h) => ({ role: h.role === "assistant" ? "model" : "user", parts: [{ text: h.text }] }))),
    { role: "user", parts: [{ text: body.message }] },
  ];
}

export function parseGeminiReply(data: unknown): string {
  const candidates = (data as { candidates?: { content?: { parts?: { text?: string }[] } }[] } | null)?.candidates;
  const text = candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
  if (!text) throw new ApiError(502, "AI returned an empty response");
  return text;
}

export async function askChatbot(body: ChatMessageInput, deps: ChatbotDeps = defaultDeps) {
  if (!deps.apiKey) throw new ApiError(503, "AI chatbot is not configured (GEMINI_API_KEY missing)");
  let r: FetchReplyLike;
  try {
    r = await deps.fetchFn(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(deps.model)}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": deps.apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: buildGeminiContents(body),
          generationConfig: { maxOutputTokens: 600, temperature: 0.4 },
        }),
        signal: AbortSignal.timeout(30_000),
      });
  } catch { throw new ApiError(502, "AI service is unavailable, please try again shortly"); }
  if (!r.ok) {
    throw new ApiError(r.status === 429 ? 429 : 502,
      r.status === 429 ? "AI quota reached, please try again later" : "AI service error, please try again shortly");
  }
  const data: unknown = await r.json().catch(() => null);
  return { reply: parseGeminiReply(data), disclaimer: DISCLAIMER };
}
