
"use client";

import { Droplet } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/lib/types";

/* =========================================
   BLOOD GROUP BADGE
========================================= */

export function BloodBadge({ group }: { group?: string }) {
  if (!group) {
    return <span className="text-sm text-muted-foreground">—</span>;
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold tracking-wide text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
      <Droplet className="size-3.5 fill-current" aria-hidden />
      {group}
    </span>
  );
}

/* =========================================
   REQUEST STATUS BADGE
========================================= */

const STATUS_STYLE: Record<RequestStatus, string> = {
  pending:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300",

  inprogress:
    "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/50 dark:text-sky-300",

  done:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300",

  canceled:
    "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

const STATUS_LABEL: Record<RequestStatus, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

export function StatusBadge({ status }: { status: string }) {
  const s: RequestStatus =
    status in STATUS_LABEL ? (status as RequestStatus) : "pending";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
        STATUS_STYLE[s]
      )}
    >
      <span
        className="size-1.5 rounded-full bg-current"
        aria-hidden
      />
      {STATUS_LABEL[s]}
    </span>
  );
}

/* =========================================
   USER ROLE BADGE
========================================= */

export function RoleBadge({ role }: { role?: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-xs font-semibold capitalize text-secondary-foreground">
      {role ?? "donor"}
    </span>
  );
}

/* =========================================
   USER STATUS BADGE
========================================= */

export function UserStatusBadge({ status }: { status?: string }) {
  const blocked = status === "blocked";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold",
        blocked
          ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
          : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {blocked ? "Blocked" : "Active"}
    </span>
  );
}

/* =========================================
   SHARED INPUT STYLES
========================================= */

export const inputCls = cn(
  "flex h-11 w-full rounded-xl border border-input",
  "bg-card px-4 text-sm text-foreground",
  "placeholder:text-muted-foreground",
  "transition-all duration-200",
  "focus-visible:border-primary focus-visible:outline-none",
  "focus-visible:ring-2 focus-visible:ring-primary/15",
  "disabled:cursor-not-allowed disabled:opacity-60"
);

export const readOnlyCls =
  "bg-secondary text-muted-foreground";

/* =========================================
   FORM FIELD
========================================= */

export function Field({
  label,
  htmlFor,
  error,
  children,
  hint,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={htmlFor}
        className="text-sm font-semibold text-foreground"
      >
        {label}
      </label>

      {children}

      {hint && !error ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="text-xs font-medium text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

/* =========================================
   MODAL
========================================= */

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 cursor-default bg-slate-950/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl sm:p-7">
        <h2 className="font-heading text-xl font-extrabold tracking-tight text-foreground">
          {title}
        </h2>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

/* =========================================
   LOADING SPINNER
========================================= */

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      className="flex items-center justify-center gap-3 py-16 text-muted-foreground"
      role="status"
      aria-live="polite"
    >
      <span
        className="size-6 animate-spin rounded-full border-[3px] border-border border-t-primary"
        aria-hidden
      />

      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

/* =========================================
   EMPTY STATE
========================================= */

export function EmptyState({
  title,
  body,
}: {
  title: string;
  body?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center shadow-sm">
      <p className="font-heading text-lg font-bold text-foreground">
        {title}
      </p>

      {body ? (
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {body}
        </p>
      ) : null}
    </div>
  );
}

/* =========================================
   ERROR BANNER
========================================= */

export function ErrorBanner({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
    >
      {message}
    </p>
  );
}

/* =========================================
   SUCCESS BANNER
========================================= */

export function SuccessBanner({ message }: { message: string }) {
  return (
    <p
      role="status"
      className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
    >
      {message}
    </p>
  );
}
