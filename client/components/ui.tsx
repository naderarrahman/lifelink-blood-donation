"use client";
import { Droplet } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/lib/types";

export function BloodBadge({ group }: { group?: string }) {
  if (!group) return <span className="text-muted-foreground">—</span>;
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-bold tracking-wide text-[#881337] dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300">
      <Droplet className="size-3" aria-hidden />{group}
    </span>
  );
}
const STATUS_STYLE: Record<RequestStatus, string> = {
  pending: "bg-amber-100 border-amber-200 text-amber-800 dark:bg-amber-950/50 dark:border-amber-900/60 dark:text-amber-300",
  inprogress: "bg-sky-100 border-sky-200 text-sky-800 dark:bg-sky-950/50 dark:border-sky-900/60 dark:text-sky-300",
  done: "bg-emerald-100 border-emerald-200 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-900/60 dark:text-emerald-300",
  canceled: "bg-stone-100 border-stone-300 text-stone-700 dark:bg-stone-800/70 dark:border-stone-700 dark:text-stone-300",
};
const STATUS_LABEL: Record<RequestStatus, string> = { pending: "Pending", inprogress: "In Progress", done: "Done", canceled: "Canceled" };
export function StatusBadge({ status }: { status: string }) {
  const s: RequestStatus = status in STATUS_LABEL ? (status as RequestStatus) : "pending";
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold", STATUS_STYLE[s])}><span className="size-2 rounded-full bg-current" aria-hidden />{STATUS_LABEL[s]}</span>;
}
export function RoleBadge({ role }: { role?: string }) {
  return <span className="inline-flex rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-semibold capitalize text-foreground">{role ?? "donor"}</span>;
}
export function UserStatusBadge({ status }: { status?: string }) {
  const blocked = status === "blocked";
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold", blocked ? "border-red-200 bg-red-100 text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300" : "border-emerald-200 bg-emerald-100 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300")}>
      <span className="size-2 rounded-full bg-current" aria-hidden />{blocked ? "Blocked" : "Active"}
    </span>
  );
}
export const inputCls = "flex h-10 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60";
export const readOnlyCls = "bg-secondary text-muted-foreground";
export function Field({ label, htmlFor, error, children, hint }: { label: string; htmlFor: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">{label}</label>
      {children}
      {hint && !error ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p role="alert" className="text-xs font-medium text-red-700">{error}</p> : null}
    </div>
  );
}
export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close dialog" className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
        <h2 className="font-heading text-lg font-bold text-foreground">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-muted-foreground" role="status">
      <span className="size-5 animate-spin rounded-full border-2 border-border border-t-[#881337]" aria-hidden />
      <span className="text-sm">{label}</span>
    </div>
  );
}
export function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <p className="font-heading font-bold text-foreground">{title}</p>
      {body ? <p className="mt-1 text-sm text-muted-foreground">{body}</p> : null}
    </div>
  );
}
export function ErrorBanner({ message }: { message: string }) {
  return <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">{message}</p>;
}
export function SuccessBanner({ message }: { message: string }) {
  return <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">{message}</p>;
}
