"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const MODES = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
] as const;

const subscribe = () => () => {};

function useIsMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export function ThemeToggle({
  variant = "compact",
}: {
  variant?: "compact" | "segmented";
}) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useIsMounted();

  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (
        wrapRef.current &&
        !wrapRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const active = mounted ? (theme ?? "system") : "system";

  const ActiveIcon = !mounted
    ? Monitor
    : active === "system"
      ? Monitor
      : resolvedTheme === "dark"
        ? Moon
        : Sun;

  if (variant === "segmented") {
    return (
      <div
        role="radiogroup"
        aria-label="Theme preference"
        className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#101a2c] p-1"
      >
        {MODES.map(({ value, label, Icon }) => {
          const selected = active === value;

          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setTheme(value)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50920]",
                selected
                  ? "bg-[#E50920] text-white shadow-md"
                  : "text-slate-400 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon className="size-3.5 shrink-0" aria-hidden />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Theme: ${active}`}
        className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-all duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50920]"
      >
        <ActiveIcon className="size-[17px]" aria-hidden />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Theme options"
          className="absolute right-0 top-full z-[60] mt-3 w-40 overflow-hidden rounded-xl border border-border bg-card p-1.5 text-card-foreground shadow-2xl"
        >
          <p className="px-2.5 pb-2 pt-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Appearance
          </p>

          {MODES.map(({ value, label, Icon }) => {
            const selected = active === value;

            return (
              <button
                key={value}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  setTheme(value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-2.5 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50920]",
                  selected
                    ? "bg-[#FFF0F2] font-semibold text-[#E50920] dark:bg-red-950/30 dark:text-red-300"
                    : "text-foreground hover:bg-secondary",
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="size-4" aria-hidden />
                  {label}
                </span>

                {selected && (
                  <Check className="size-4" aria-hidden />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
