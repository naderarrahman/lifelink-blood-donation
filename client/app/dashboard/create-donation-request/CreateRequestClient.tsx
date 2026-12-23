"use client";

import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Droplet,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { api, errMsg } from "@/lib/api";
import { useDashboardProfile } from "@/components/hooks";
import { RequestForm } from "@/components/RequestForm";
import { ErrorBanner } from "@/components/ui";
import { DashboardLoadingFrame } from "@/components/DashboardLoadingFrame";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

export function CreateRequestClient() {
  const { profile, ready, profileSettled } = useDashboardProfile();
  const router = useRouter();

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const allowed =
    profile?.role === "donor" || profile?.role === "admin";

  if (!ready || !profile || !profileSettled) {
    return <DashboardLoadingFrame />;
  }

  if (!allowed) {
    return <DashboardLoadingFrame />;
  }

  if (profile.status === "blocked") {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-5">
        <div>
          <h2 className="text-xl font-bold text-[#172033]">
            Request unavailable
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your account currently cannot create donation requests.
          </p>
        </div>

        <div className="rounded-2xl border border-red-200 bg-white p-5 shadow-sm">
          <ErrorBanner message="Your account is blocked, so you cannot create a donation request. Please contact an administrator." />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      {/* Intro banner: title is intentionally omitted because
          DashboardShell already displays the page title. */}
      <section className="relative overflow-hidden rounded-2xl border border-rose-100 bg-gradient-to-br from-white via-rose-50/70 to-[#fff0f2] px-5 py-7 shadow-sm sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full border border-rose-200/50" />
        <div className="pointer-events-none absolute -right-3 -top-12 size-44 rounded-full border border-rose-200/50" />

        <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-rose-600">
              <Droplet className="size-3.5 fill-rose-500" />
              Blood Donation Request
            </div>

            <p className="mt-4 text-base font-semibold leading-7 text-[#172033] sm:text-lg">
              Help connect someone in need with a suitable blood donor.
            </p>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
              Share accurate information about the patient, required blood
              group and donation location so potential donors can respond
              quickly through LifeLink.
            </p>
          </div>

          <div className="flex size-24 shrink-0 items-center justify-center self-center rounded-3xl border border-rose-100 bg-white shadow-sm sm:size-28 sm:self-auto">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 sm:size-20">
              <HeartHandshake className="size-9 sm:size-11" />
            </div>
          </div>
        </div>
      </section>

      {/* Information cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200/70 bg-amber-50/70 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600 shadow-sm">
            <Droplet className="size-5" />
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#172033]">
              Pending Approval
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Your request will be submitted with its initial pending
              status.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
            <ShieldCheck className="size-5" />
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#172033]">
              Share Accurate Details
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Correct patient and location information helps donors
              respond effectively.
            </p>
          </div>
        </div>
      </div>

      {/* Request form */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <HeartHandshake className="size-5" />
          </div>

          <div>
            <h3 className="font-bold text-[#172033]">
              Request Information
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Fill in the details below to submit your request.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          {err ? (
            <div className="mb-5">
              <ErrorBanner message={err} />
            </div>
          ) : null}

          <RequestForm
            profile={profile}
            submitLabel="Request"
            busy={busy}
            onSubmit={async (v) => {
              setBusy(true);
              setErr("");

              try {
                await api.post("/api/donation-requests", v);

                toast.success("Donation request created.");

                router.push("/dashboard/my-donation-requests");
              } catch (e) {
                const msg = errMsg(
                  e,
                  "Could not create request."
                );

                setErr(msg);
                toast.error(msg);
              } finally {
                setBusy(false);
              }
            }}
          />
        </div>
      </section>

      <div className="flex items-center gap-2 px-1 text-xs text-slate-400">
        <CheckCircle2 className="size-4 shrink-0" />
        Please verify the information before submitting your request.
      </div>

      <div className="flex justify-start">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/dashboard")}
          className="gap-2"
        >
          <ArrowLeft className="size-4" />
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
}
