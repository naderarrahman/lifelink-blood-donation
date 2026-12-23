
import { Activity, Droplet, HeartPulse } from "lucide-react";

export function DashboardLoadingFrame({
  label = "Loading...",
}: {
  label?: string;
}) {
  return (
    <div className="relative flex min-h-[65vh] w-full flex-col items-center justify-center overflow-hidden px-4">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 size-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-100/50 blur-[90px] dark:bg-rose-950/20" />

      {/* Animated loading visual */}
      <div className="relative mb-8 flex size-32 items-center justify-center">
        {/* Orbit rings */}
        <div className="absolute inset-0 rounded-full border border-dashed border-rose-200/80 dark:border-rose-900/50" />

        <div className="absolute inset-3 rounded-full border border-rose-100 dark:border-rose-900/40" />

        {/* Orbiting dot */}
        <div className="absolute inset-0 animate-spin [animation-duration:8s] motion-reduce:animate-none">
          <span className="absolute left-1/2 top-0 size-2.5 -translate-x-1/2 rounded-full bg-rose-500 shadow-[0_0_12px_rgba(225,29,72,0.5)]" />
        </div>

        {/* Main icon container */}
        <div className="relative flex size-[76px] items-center justify-center rounded-[26px] border border-rose-100 bg-white shadow-[0_12px_40px_rgba(225,29,72,0.12)] dark:border-rose-900/50 dark:bg-[#172438] dark:shadow-none">
          <div className="absolute inset-0 animate-pulse rounded-[26px] bg-gradient-to-br from-rose-50 to-transparent dark:from-rose-950/30 motion-reduce:animate-none" />

          <Droplet className="relative size-9 animate-bounce fill-rose-600 text-rose-600 [animation-duration:2s] motion-reduce:animate-none" />
        </div>

        {/* Heartbeat indicator */}
        <div className="absolute -bottom-1 -right-3 flex size-10 items-center justify-center rounded-2xl border border-rose-100 bg-white shadow-lg shadow-rose-100/50 dark:border-slate-700 dark:bg-[#172438] dark:shadow-none">
          <HeartPulse className="size-5 animate-pulse text-rose-600 motion-reduce:animate-none" />
        </div>

        {/* Small accent */}
        <span className="absolute -left-1 bottom-5 size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]" />
      </div>

      {/* Loading text */}
      <div className="relative text-center">
        <div className="mb-2 flex items-center justify-center gap-2">
          <Activity className="size-3.5 text-rose-600" />

          <span className="text-[10px] font-bold uppercase tracking-[2.5px] text-rose-600">
            LifeLink Workspace
          </span>
        </div>

        <h2 className="font-heading text-lg font-bold tracking-tight text-[#172033] dark:text-white">
          {label}
        </h2>

        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Preparing your LifeLink experience
        </p>
      </div>

      {/* Loading progress decoration */}
      <div className="relative mt-7 h-1 w-36 overflow-hidden rounded-full bg-rose-100 dark:bg-slate-800">
        <div className="absolute inset-y-0 left-0 w-1/2 animate-pulse rounded-full bg-gradient-to-r from-rose-400 to-rose-600 motion-reduce:animate-none" />
      </div>
    </div>
  );
}
