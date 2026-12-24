"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Droplet,
  HeartPulse,
  Send,
  X,
  Sparkles,
  ShieldCheck,
  Bot,
  MessageCircle,
} from "lucide-react";
import { api, ApiRequestError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Msg = {
  role: "user" | "assistant";
  text: string;
};

const QUICK = [
  "Am I eligible to donate?",
  "How do I prepare?",
  "What happens after donating?",
];

function BloodDropLogo({
  size = "normal",
}: {
  size?: "normal" | "small" | "large";
}) {
  const sizes = {
    small: "size-8",
    normal: "size-11",
    large: "size-[66px]",
  };

  const iconSizes = {
    small: "size-4",
    normal: "size-6",
    large: "size-8",
  };

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full",
        "bg-[#E50920] text-white",
        "shadow-[0_5px_18px_rgba(229,9,32,0.25)]",
        sizes[size],
      )}
    >
      <Droplet
        className={cn(
          "fill-white text-white",
          iconSizes[size],
        )}
        strokeWidth={1.7}
      />

      <HeartPulse
        className={cn(
          "absolute text-[#E50920]",
          size === "small" ? "size-2.5" : size === "normal" ? "size-4" : "size-[21px]",
        )}
        strokeWidth={3}
      />
    </div>
  );
}

export function Chatbot() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Hello! 👋 Welcome to LifeLink. I'm here to help you with blood donation eligibility, preparation, the donation process and aftercare. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [disclaimer, setDisclaimer] = useState("");

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  useEffect(() => {
    const el = listRef.current;
    if (el) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [msgs, open, busy]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const send = async (text: string) => {
    const t = text.trim();

    if (!t || busy) return;

    setError("");
    setBusy(true);

    const history = msgs.slice(-6);

    setMsgs((current) => [
      ...current,
      { role: "user", text: t },
    ]);

    setInput("");

    try {
      const response = await api.post<{
        reply: string;
        disclaimer?: string;
      }>("/api/chatbot", {
        message: t,
        history,
      });

      setDisclaimer(response.disclaimer ?? "");

      setMsgs((current) => [
        ...current,
        { role: "assistant", text: response.reply },
      ]);
    } catch (e) {
      setError(
        e instanceof ApiRequestError
          ? e.message
          : "Chatbot unavailable. Please try again.",
      );

      setMsgs((current) => [
        ...current,
        {
          role: "assistant",
          text: "Sorry, I'm unable to respond right now. Please try again later or consult a healthcare professional for personal medical guidance.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  // Hidden on dashboard routes (same pathname pattern as Navbar/Footer):
  // the fixed launcher overlapped dashboard pagination/bottom-right controls.
  // All hooks above run unconditionally; this guard sits after them.
  if (pathname === "/dashboard" || pathname?.startsWith("/dashboard/")) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col items-end gap-3 sm:bottom-7 sm:right-7">
      {open && (
        <section
          aria-label="LifeLink blood donation assistant"
          className={cn(
            "flex h-[min(640px,calc(100dvh-105px))]",
            "w-[calc(100vw-32px)] max-w-[390px] flex-col",
            "overflow-hidden rounded-[26px]",
            "border border-slate-200 bg-white",
            "shadow-[0_24px_80px_-20px_rgba(23,32,51,0.30)]",
            "animate-in fade-in slide-in-from-bottom-4 duration-300",
            "dark:border-slate-700 dark:bg-slate-950",
          )}
        >
          {/* Header */}
          <header className="relative overflow-hidden bg-[#172033] px-5 pb-5 pt-5 text-white">
            <div className="pointer-events-none absolute -right-12 -top-16 size-44 rounded-full border-[25px] border-white/[0.04]" />
            <div className="pointer-events-none absolute -bottom-20 right-16 size-40 rounded-full bg-[#E50920]/15 blur-3xl" />

            <div className="relative flex items-center justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative">
                  <div className="rounded-2xl bg-white p-1.5 shadow-lg">
                    <BloodDropLogo size="normal" />
                  </div>

                  <span className="absolute -bottom-1 -right-1 size-3.5 rounded-full border-[2.5px] border-[#172033] bg-emerald-400" />
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-[16px] font-bold tracking-tight">
                    LifeLink Assistant
                  </h2>

                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-300">
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    Always here to help
                  </div>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close assistant"
                onClick={() => setOpen(false)}
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="relative mt-5 flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.07] px-3.5 py-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E50920]">
                <Sparkles className="size-4 text-white" />
              </div>

              <div>
                <p className="text-xs font-semibold text-white">
                  Your donation guide
                </p>
                <p className="mt-0.5 text-[10px] text-slate-300">
                  Ask questions. Get helpful answers.
                </p>
              </div>
            </div>
          </header>

          {/* Disclaimer */}
          <div className="flex items-start gap-2.5 border-b border-amber-100 bg-amber-50 px-4 py-3 dark:border-amber-900/40 dark:bg-amber-950/30">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />

            <p className="text-[10px] leading-relaxed text-amber-900 dark:text-amber-200">
              General educational information only. For personal medical
              advice, consult a healthcare professional.
            </p>
          </div>

          {/* Conversation */}
          <div
            ref={listRef}
            aria-live="polite"
            aria-relevant="additions"
            className="flex-1 space-y-4 overflow-y-auto bg-[#F8FAFC] px-4 py-5 dark:bg-slate-950"
          >
            <div className="flex justify-center">
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[10px] font-medium text-slate-400 dark:border-slate-800 dark:bg-slate-900">
                Today · Conversation
              </span>
            </div>

            {msgs.map((message, index) => (
              <div
                key={index}
                className={cn(
                  "flex items-end gap-2.5",
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start",
                )}
              >
                {message.role === "assistant" && (
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                    <BloodDropLogo size="small" />
                  </div>
                )}

                <div
                  className={cn(
                    "max-w-[82%] rounded-2xl px-3.5 py-3",
                    "text-[12px] leading-[1.75] shadow-sm",
                    message.role === "user"
                      ? "rounded-br-md bg-[#E50920] text-white"
                      : "rounded-bl-md border border-slate-200 bg-white text-[#172033] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200",
                  )}
                >
                  <p className="whitespace-pre-wrap">
                    {message.text}
                  </p>
                </div>
              </div>
            ))}

            {disclaimer && (
              <div className="ml-10 max-w-[82%] rounded-xl border border-[#FFE0E4] bg-[#FFF0F2] px-3 py-2 dark:border-rose-900/40 dark:bg-rose-950/30">
                <p className="text-[10px] leading-relaxed text-[#9F1239] dark:text-rose-200">
                  {disclaimer}
                </p>
              </div>
            )}

            {busy && (
              <div className="flex items-end gap-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                  <Bot className="size-4 text-[#E50920]" />
                </div>

                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
                  <span className="size-1.5 animate-bounce rounded-full bg-[#E50920] [animation-delay:-0.2s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-[#E50920]/70 [animation-delay:-0.1s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-[#E50920]/40" />
                  <span className="ml-1 text-[10px] font-medium text-slate-400">
                    Thinking...
                  </span>
                </div>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="ml-10 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300"
              >
                {error}
              </p>
            )}
          </div>

          {/* Suggested questions */}
          <div className="border-t border-slate-100 bg-white px-4 pb-3 pt-3 dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-2 flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-[#E50920]" />

              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                Try asking
              </span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {QUICK.map((question) => (
                <button
                  key={question}
                  type="button"
                  disabled={busy}
                  onClick={() => send(question)}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-2",
                    "border-[#FFD5DA] bg-[#FFF0F2]",
                    "text-[10px] font-semibold text-[#C9081B]",
                    "transition hover:border-[#E50920] hover:bg-[#FFE3E7]",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    "dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200",
                  )}
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <form
            className="flex items-center gap-2 border-t border-slate-100 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950"
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
          >
            <label htmlFor={inputId} className="sr-only">
              Message the assistant
            </label>

            <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 transition focus-within:border-[#E50920] focus-within:ring-4 focus-within:ring-red-100 dark:border-slate-700 dark:bg-slate-900 dark:focus-within:ring-red-950/40">
              <MessageCircle className="size-4 shrink-0 text-slate-400" />

              <input
                ref={inputRef}
                id={inputId}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Type your question..."
                disabled={busy}
                autoComplete="off"
                className="h-full min-w-0 flex-1 bg-transparent text-xs text-[#172033] outline-none placeholder:text-slate-400 dark:text-white"
              />
            </div>

            <Button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="size-11 shrink-0 rounded-xl bg-[#E50920] text-white shadow-md shadow-red-200/50 transition hover:bg-[#C9081B] disabled:opacity-40 dark:shadow-none"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </section>
      )}

      {/* Floating launcher */}
      <div className="group relative">
        {!open && (
          <div className="absolute bottom-full right-0 mb-4 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#172033] shadow-lg shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
            Need help? Chat with us
            <span className="absolute -bottom-1 right-6 size-2 rotate-45 border-b border-r border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900" />
          </div>
        )}

        <button
          type="button"
          aria-label={
            open
              ? "Close blood donation assistant"
              : "Open blood donation assistant"
          }
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
          className={cn(
            "relative flex size-[66px] items-center justify-center rounded-full",
            "bg-[#E50920] text-white",
            "shadow-[0_8px_28px_rgba(229,9,32,0.30)]",
            "transition-all duration-300",
            "hover:scale-110 hover:bg-[#C9081B]",
            "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-200 focus-visible:ring-offset-4",
          )}
        >
          {!open && (
            <>
              <span className="absolute inset-[-6px] rounded-full border border-[#E50920]/25" />
              <span className="absolute inset-[-11px] animate-ping rounded-full border border-[#E50920]/15 [animation-duration:3s]" />
            </>
          )}

          <span className="relative flex size-[54px] items-center justify-center rounded-full border border-white/25 bg-white/10">
            {open ? (
              <X className="size-7" strokeWidth={2.2} />
            ) : (
              <BloodDropLogo size="large" />
            )}
          </span>

          {!open && (
            <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full border-[3px] border-white bg-emerald-400 dark:border-slate-950">
              <span className="size-1.5 rounded-full bg-white" />
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
