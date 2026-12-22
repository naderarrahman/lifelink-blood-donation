"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { MessageCircleHeart, Send, X } from "lucide-react";
import { api, ApiRequestError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; text: string };
const QUICK = ["Am I eligible to donate?", "How do I prepare?", "What happens after donating?"];
export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", text: "Hello! I can explain donor eligibility, preparation, the donation process and aftercare. Ask me anything about blood donation." }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [disclaimer, setDisclaimer] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  // Keep the newest message visible (P1): scroll only the message list, never the page.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, open]);
  const send = async (text: string) => {
    const t = text.trim(); if (!t || busy) return;
    setError(""); setBusy(true);
    const history = msgs.slice(-6);
    setMsgs((m) => [...m, { role: "user", text: t }]); setInput("");
    try {
      const r = await api.post<{ reply: string; disclaimer?: string }>("/api/chatbot", { message: t, history });
      setDisclaimer(r.disclaimer ?? "");
      setMsgs((m) => [...m, { role: "assistant", text: r.reply }]);
    } catch (e) {
      setError(e instanceof ApiRequestError ? e.message : "Chatbot unavailable.");
      setMsgs((m) => [...m, { role: "assistant", text: "Sorry, the assistant is unavailable right now. Please consult a healthcare professional or a nearby blood bank for guidance." }]);
    } finally { setBusy(false); }
  };
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open ? (
        <section aria-label="Blood donation assistant" className="flex h-[32rem] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-xl border border-border bg-card shadow-lg">
          <header className="flex items-center justify-between bg-[#881337] px-4 py-3 text-white">
            <p className="font-heading font-bold">Blood Donation Assistant</p>
            <button aria-label="Close assistant" onClick={() => setOpen(false)} className="rounded p-1 hover:bg-white/20"><X className="size-5" aria-hidden /></button>
          </header>
          <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">General education only. For personal medical advice, consult a healthcare professional — the assistant cannot diagnose.</p>
          <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto p-3" aria-live="polite">
            {msgs.map((m, i) => (
              <Fragment key={i}>
                <p className={cn("max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm", m.role === "user" ? "ml-auto bg-[#881337] text-white" : "bg-secondary text-foreground")}>{m.text}</p>
                {/* Server disclaimer (P2) shown once, beneath the latest assistant reply; persistent banner above remains. */}
                {disclaimer && i === msgs.reduce((acc, mm, idx) => (mm.role === "assistant" ? idx : acc), -1) ? (
                  <p className="max-w-[85%] text-xs text-muted-foreground">{disclaimer}</p>
                ) : null}
              </Fragment>
            ))}
            {busy ? <p className="text-sm text-muted-foreground">Thinking…</p> : null}
            {error ? <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-400">{error}</p> : null}
          </div>
          <div className="flex flex-wrap gap-1.5 px-3 pb-2">
            {QUICK.map((q) => <button key={q} onClick={() => send(q)} className="rounded-full border border-rose-200 bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground hover:opacity-90 dark:border-rose-900/60">{q}</button>)}
          </div>
          <form className="flex gap-2 border-t border-border p-3" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <label htmlFor="chat-input" className="sr-only">Message the assistant</label>
            <input id="chat-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about donating…" className="h-10 flex-1 rounded-md border border-input px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#881337]" />
            <Button type="submit" disabled={busy || !input.trim()} aria-label="Send message"><Send className="size-4" aria-hidden /></Button>
          </form>
        </section>
      ) : null}
      <button aria-label="Open blood donation assistant" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex size-14 items-center justify-center rounded-full bg-[#881337] text-white shadow-lg hover:bg-[#6B0F2B] focus-visible:ring-2 focus-visible:ring-[#881337] focus-visible:ring-offset-2">
        {open ? <X className="size-6" aria-hidden /> : <MessageCircleHeart className="size-7" aria-hidden />}
      </button>
    </div>
  );
}
