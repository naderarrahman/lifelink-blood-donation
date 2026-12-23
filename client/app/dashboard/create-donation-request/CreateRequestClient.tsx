"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Droplet,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";

import { api, errMsg } from "@/lib/api";
import { useDashboardProfile } from "@/components/hooks";
import { RequestForm } from "@/components/RequestForm";
import { ErrorBanner, SuccessBanner } from "@/components/ui";
import { DashboardLoadingFrame } from "@/components/DashboardLoadingFrame";
import { toast } from "@/components/ui/toast";

export function CreateRequestClient() {
  const { profile, ready, profileSettled } = useDashboardProfile();
  const router = useRouter();

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const canCreate =
    profile?.role === "donor" || profile?.role === "admin";

  useEffect(() => {
    if (profileSettled && profile && !canCreate) {
      router.replace("/dashboard");
    }
  }, [profile, profileSettled, canCreate, router]);

  if (!ready || !profile || !profileSettled) {
    return <DashboardLoadingFrame />;
  }

  if (!canCreate) {
    return <DashboardLoadingFrame />;
  }

  const blocked = profile.status === "blocked";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7 pb-8">
      {/* Page heading */}
      <div className="relative overflow-hidden rounded-2xl border border-rose-100 bg-gradient-to-br from-white via-rose-50/70 to-white p-6 sm:p-8 dark:border-rose-900/30 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
        <div className="pointer-events-none absolute -right-10 -top-16 size-56 rounded-full bg-rose-100/60 blur-3xl dark:bg-rose-900/20" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:border-rose-900/50 dark:bg-slate-800 dark:text-rose-300">
              <Droplet className="size-3.5 fill-rose-500 text-rose-500" />
              Blood Donation Request
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#172033] sm:text-3xl dark:text-white">
              Create a Donation Request
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Share the details of someone who needs blood. Help connect
              them with a suitable donor through LifeLink.
            </p>
          </div>

          <div className="hidden size-24 shrink-0 items-center justify-center rounded-3xl border border-rose-100 bg-white shadow-sm sm:flex dark:border-slate-700 dark:bg-slate-800">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-950/40">
              <HeartHandshake className="size-9 text-rose-600 dark:text-rose-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Information highlights */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
            <Clock3 className="size-4.5" />
          </div>

          <div>
            <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
              Starts as Pending
            </p>
            <p className="mt-1 text-xs leading-5 text-amber-800/80 dark:text-amber-300/70">
              Every new donation request starts with pending status.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/20">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
            <ShieldCheck className="size-4.5" />
          </div>

          <div>
            <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
              Responsible Requests
            </p>
            <p className="mt-1 text-xs leading-5 text-emerald-800/80 dark:text-emerald-300/70">
              Provide accurate information to help donors respond.
            </p>
          </div>
        </div>
      </div>

      {/* Form container */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7 dark:border-slate-800">
          <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
            <Droplet className="size-5 fill-rose-500" />
          </div>

          <div>
            <h2 className="text-base font-bold text-[#172033] dark:text-white">
              Request Information
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Fill in the details below to submit your request.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          {err && (
            <div className="mb-5">
              <ErrorBanner message={err} />
            </div>
          )}

          {ok && (
            <div className="mb-5">
              <SuccessBanner message={ok} />
            </div>
          )}

          {blocked ? (
            <div
              role="alert"
              className="flex items-start gap-4 rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-900/60 dark:bg-red-950/30"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400">
                <AlertCircle className="size-5" />
              </div>

              <div>
                <h3 className="font-bold text-red-800 dark:text-red-300">
                  Account temporarily blocked
                </h3>
                <p className="mt-1 text-sm leading-6 text-red-700/90 dark:text-red-300/80">
                  Your account is blocked, so you cannot create a donation
                  request. Please contact an administrator for assistance.
                </p>
              </div>
            </div>
          ) : (
            <RequestForm
              profile={profile}
              submitLabel="Create Donation Request"
              busy={busy}
              onSubmit={async (v) => {
                setBusy(true);
                setErr("");

                try {
                  await api.post("/api/donation-requests", v);

                  setOk("Request created and now pending.");
                  toast.success("Donation request created.");

                  setTimeout(() => {
                    router.push("/dashboard/my-donation-requests");
                  }, 600);
                } catch (e) {
                  const msg = errMsg(e, "Could not create request.");
                  setErr(msg);
                  toast.error(msg);
                } finally {
                  setBusy(false);
                }
              }}
            />
          )}
        </div>
      </section>

      {/* Bottom navigation */}
      <div className="flex justify-start">
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-[#172033] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
