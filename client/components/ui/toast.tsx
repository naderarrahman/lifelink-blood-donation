"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  message: string;
}

type Listener = (items: ToastItem[]) => void;

const MAX_TOASTS = 4;
const AUTO_DISMISS_MS = 4500;

let memoryToasts: ToastItem[] = [];
const listeners = new Set<Listener>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

function emit() {
  for (const l of listeners) l(memoryToasts);
}

/** Ensures toast text is human-readable and never leaks raw tokens or stack traces. */
function sanitizeMessage(raw: string, fallback: string): string {
  const cleaned = raw.replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "[redacted]").trim();
  if (!cleaned || /\bat\s+\S+\s+\(/.test(cleaned)) return fallback;
  return cleaned.length > 180 ? `${cleaned.slice(0, 177)}…` : cleaned;
}

function scheduleDismiss(id: string) {
  const existing = timers.get(id);
  if (existing) clearTimeout(existing);
  timers.set(
    id,
    setTimeout(() => {
      dismissToast(id);
    }, AUTO_DISMISS_MS),
  );
}

function pauseTimer(id: string) {
  const existing = timers.get(id);
  if (existing) {
    clearTimeout(existing);
    timers.delete(id);
  }
}

export function dismissToast(id?: string) {
  if (!id) {
    for (const t of timers.values()) clearTimeout(t);
    timers.clear();
    memoryToasts = [];
    emit();
    return;
  }
  pauseTimer(id);
  memoryToasts = memoryToasts.filter((t) => t.id !== id);
  emit();
}

function pushToast(variant: ToastVariant, rawMessage: string) {
  const fallback =
    variant === "error"
      ? "Something went wrong. Please try again."
      : variant === "success"
        ? "Action completed."
        : "Notice";
  const message = sanitizeMessage(rawMessage, fallback);

  // Deduplicate identical active toast messages to avoid duplicate notifications.
  const duplicate = memoryToasts.find((t) => t.variant === variant && t.message === message);
  if (duplicate) {
    scheduleDismiss(duplicate.id);
    return duplicate.id;
  }

  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  memoryToasts = [...memoryToasts, { id, variant, message }].slice(-MAX_TOASTS);
  emit();
  scheduleDismiss(id);
  return id;
}

export const toast = {
  success: (message: string) => pushToast("success", message),
  error: (message: string) => pushToast("error", message),
  info: (message: string) => pushToast("info", message),
  dismiss: dismissToast,
};

const VARIANT_STYLE: Record<ToastVariant, { card: string; iconWrap: string; Icon: typeof CheckCircle2 }> = {
  success: {
    card: "border-emerald-200 bg-card dark:border-emerald-900/60",
    iconWrap: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    Icon: CheckCircle2,
  },
  error: {
    card: "border-red-200 bg-card dark:border-red-900/60",
    iconWrap: "bg-red-50 text-[#B91C1C] dark:bg-red-950/60 dark:text-red-300",
    Icon: AlertCircle,
  },
  info: {
    card: "border-border bg-card",
    iconWrap: "bg-accent text-accent-foreground",
    Icon: Info,
  },
};

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>(memoryToasts);

  useEffect(() => {
    listeners.add(setItems);
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      aria-label="Notifications"
      className="pointer-events-none fixed top-4 right-4 left-4 z-50 flex flex-col gap-2.5 sm:top-5 sm:right-5 sm:left-auto sm:w-96"
    >
      {items.map((t) => {
        const { card, iconWrap, Icon } = VARIANT_STYLE[t.variant];
        return (
          <div
            key={t.id}
            role={t.variant === "error" ? "alert" : "status"}
            aria-live={t.variant === "error" ? "assertive" : "polite"}
            onMouseEnter={() => pauseTimer(t.id)}
            onMouseLeave={() => scheduleDismiss(t.id)}
            onFocus={() => pauseTimer(t.id)}
            onBlur={() => scheduleDismiss(t.id)}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2",
              card,
            )}
          >
            <span className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg", iconWrap)}>
              <Icon className="size-4" aria-hidden />
            </span>
            <p className="min-w-0 flex-1 text-sm font-medium leading-snug text-foreground">{t.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#881337]"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}
