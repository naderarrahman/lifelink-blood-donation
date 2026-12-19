import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../../shared/domain.js";
import { askChatbot, buildGeminiContents, parseGeminiReply, SYSTEM_PROMPT, type ChatbotDeps, type FetchFn, type FetchInitLike } from "./chatbot.service.js";

const BODY = { message: "Can I donate?", history: [{ role: "user" as const, text: "Hi" }, { role: "assistant" as const, text: "Hello!" }] };
const isErr = (status: number, message: string) => (e: unknown) =>
  e instanceof ApiError && e.status === status && e.message === message;

function stubFetch(reply: { ok?: boolean; status?: number; json?: () => Promise<unknown> } = {}) {
  const calls: { url: string; init: FetchInitLike }[] = [];
  const fetchFn: FetchFn = async (url, init) => {
    calls.push({ url, init });
    return {
      ok: reply.ok ?? true,
      status: reply.status ?? 200,
      json: reply.json ?? (async () => ({ candidates: [{ content: { parts: [{ text: "Yes, most healthy adults can donate." }] } }] })),
    };
  };
  return { fetchFn, calls };
}
const depsWith = (fetchFn: FetchFn, over: Partial<ChatbotDeps> = {}): ChatbotDeps => ({
  apiKey: "test-key-value", model: "gemini-3.5-flash-lite", fetchFn, ...over,
});

test("successful reply is returned with disclaimer; URL, headers and payload are exact", async () => {
  const { fetchFn, calls } = stubFetch();
  const out = await askChatbot(BODY, depsWith(fetchFn));
  assert.deepEqual(out, {
    reply: "Yes, most healthy adults can donate.",
    disclaimer: "General information only — consult a healthcare professional for personal medical advice.",
  });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent");
  assert.equal(calls[0].init.method, "POST");
  assert.equal(calls[0].init.headers["x-goog-api-key"], "test-key-value");
  assert.equal(calls[0].init.headers["content-type"], "application/json");
  const payload = JSON.parse(calls[0].init.body) as Record<string, any>;
  assert.equal(payload.systemInstruction.parts[0].text, SYSTEM_PROMPT);
  assert.deepEqual(payload.generationConfig, { maxOutputTokens: 600, temperature: 0.4 });
  assert.deepEqual(payload.contents, [
    { role: "user", parts: [{ text: "Hi" }] },
    { role: "model", parts: [{ text: "Hello!" }] },
    { role: "user", parts: [{ text: "Can I donate?" }] },
  ]);
});

test("SYSTEM prompt is the exact established text", () => {
  assert.equal(SYSTEM_PROMPT, "You are LifeLink's blood-donation education assistant. Answer only about blood donation: eligibility, preparation, the donation process, and aftercare. Be clear, supportive and concise. Never diagnose, never give personal medical advice, and always remind the user to consult a healthcare professional for personal medical questions. If asked about something else, gently redirect to blood donation topics.");
});

test("model is URL-encoded in the endpoint", async () => {
  const { fetchFn, calls } = stubFetch();
  await askChatbot({ message: "Hi?" }, depsWith(fetchFn, { model: "my/model v2" }));
  assert.ok(calls[0].url.includes("/models/my%2Fmodel%20v2:generateContent"), calls[0].url);
});

test("history mapping and current-message-last ordering (buildGeminiContents)", () => {
  assert.deepEqual(buildGeminiContents(BODY), [
    { role: "user", parts: [{ text: "Hi" }] },
    { role: "model", parts: [{ text: "Hello!" }] },
    { role: "user", parts: [{ text: "Can I donate?" }] },
  ]);
  assert.deepEqual(buildGeminiContents({ message: "Solo" }), [{ role: "user", parts: [{ text: "Solo" }] }]);
});

test("multipart reply text is joined and trimmed", async () => {
  const { fetchFn } = stubFetch({ json: async () => ({ candidates: [{ content: { parts: [{ text: "  Eat iron-rich " }, { text: "foods first. " }, { text: "" }] } }] }) });
  const out = await askChatbot({ message: "How to prepare?" }, depsWith(fetchFn));
  assert.equal(out.reply, "Eat iron-rich foods first.");
  assert.equal(parseGeminiReply({ candidates: [{ content: { parts: [{ text: "a" }, { text: "b" }] } }] }), "ab");
});

test("missing API key -> exact 503 without calling fetch", async () => {
  const { fetchFn, calls } = stubFetch();
  await assert.rejects(askChatbot(BODY, depsWith(fetchFn, { apiKey: "" })),
    isErr(503, "AI chatbot is not configured (GEMINI_API_KEY missing)"));
  assert.equal(calls.length, 0);
});

test("provider 429 -> exact quota error; other non-2xx -> exact 502 service error", async () => {
  const q = stubFetch({ ok: false, status: 429 });
  await assert.rejects(askChatbot(BODY, depsWith(q.fetchFn)), isErr(429, "AI quota reached, please try again later"));
  const s500 = stubFetch({ ok: false, status: 500 });
  await assert.rejects(askChatbot(BODY, depsWith(s500.fetchFn)), isErr(502, "AI service error, please try again shortly"));
  const s400 = stubFetch({ ok: false, status: 400 });
  await assert.rejects(askChatbot(BODY, depsWith(s400.fetchFn)), isErr(502, "AI service error, please try again shortly"));
});

test("fetch rejection (network/timeout) -> exact 502 unavailable error, no provider detail leaked", async () => {
  const fetchFn: FetchFn = async () => { throw new Error("ECONNRESET secret-internal-detail"); };
  await assert.rejects(askChatbot(BODY, depsWith(fetchFn)),
    (e: unknown) => isErr(502, "AI service is unavailable, please try again shortly")(e) && !(e as Error).message.includes("secret"));
});

test("malformed JSON -> exact empty-response 502", async () => {
  const { fetchFn } = stubFetch({ json: async () => { throw new SyntaxError("Unexpected token"); } });
  await assert.rejects(askChatbot(BODY, depsWith(fetchFn)), isErr(502, "AI returned an empty response"));
});

test("missing candidates/content/parts/text and empty text -> exact empty-response 502", async () => {
  for (const data of [null, {}, { candidates: [] }, { candidates: [{ content: {} }] }, { candidates: [{ content: { parts: [] } }] }, { candidates: [{ content: { parts: [{ text: "   " }] } }] }]) {
    assert.throws(() => parseGeminiReply(data), isErr(502, "AI returned an empty response"));
    const { fetchFn } = stubFetch({ json: async () => data });
    await assert.rejects(askChatbot({ message: "Hi?" }, depsWith(fetchFn)), isErr(502, "AI returned an empty response"));
  }
});
