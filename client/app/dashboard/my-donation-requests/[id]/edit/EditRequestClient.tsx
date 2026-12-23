"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardEdit,
  Droplet,
  HeartHandshake,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { api, errMsg } from "@/lib/api";
import { useDashboardProfile } from "@/components/hooks";
import { RequestForm } from "@/components/RequestForm";
import { ErrorBanner } from "@/components/ui";
import { DashboardLoadingFrame } from "@/components/DashboardLoadingFrame";
import { toast } from "@/components/ui/toast";
import type { DonationRequest } from "@/lib/types";

export function EditRequestClient() {
  const { id } = useParams<{ id: string }>();
  const { profile, ready, profileSettled } = useDashboardProfile();
  const router = useRouter();

  const [doc, setDoc] = useState<DonationRequest | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [submitErr, setSubmitErr] = useState("");
  const [busy, setBusy] = useState(false);

  const isVolunteer = profile?.role === "volunteer";

  useEffect(() => {
    if (profileSettled && profile && isVolunteer) {
      router.replace("/dashboard");
    }
  }, [profile, profileSettled, isVolunteer, router]);

  useEffect(() => {
    if (!profile || !profileSettled || profile.role === "volunteer") {
      return;
    }

    api
      .get<DonationRequest>(`/api/donation-requests/${id}`)
      .then(setDoc)
      .catch((e) =>
        setLoadErr(
          errMsg(e, "Could not load this request.")
        )
      );
  }, [profile?.id, profile?.role, profileSettled, id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready || !profile || !profileSettled) {
    return <DashboardLoadingFrame />;
  }

  if (isVolunteer) {
    return <DashboardLoadingFrame />;
  }

  if (loadErr) {
    return (
      <div className="mx-auto max-w-4xl">
        <ErrorBanner message={loadErr} />
      </div>
    );
  }

  if (!doc) {
    return <DashboardLoadingFrame label="Loading request…" />;
  }

  const canEdit =
    profile.role === "admin" ||
    doc.requesterId === profile.id;

  if (!canEdit) {
    return (
      <div className="mx-auto max-w-4xl">
        <ErrorBanner message="You do not have permission to edit this request." />
      </div>
    );
  }

  if (profile.status === "blocked") {
    return (
      <div className="mx-auto max-w-4xl space-y-5">
        <div>
          <p className="mb-2 text-sm font-semibold text-rose-600">
            Request Management
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#172033]">
            Edit Donation Request
          </h1>
        </div>

        <div className="overflow-hidden rounded-2xl border border-red-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-red-100 bg-red-50 px-5 py-4">
            <div className="flex size-10 items-center justify-center rounded-xl bg-white text-red-600">
              <ShieldAlert className="size-5" />
            </div>

            <div>
              <h3 className="font-bold text-red-900">
                Editing unavailable
              </h3>
              <p className="mt-0.5 text-xs text-red-700">
                Account restriction
              </p>
            </div>
          </div>

          <div className="p-5">
            <p
              role="alert"
              className="text-sm leading-6 text-slate-600"
            >
              Your account is blocked, so you cannot edit this
              request. Please contact an administrator.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-rose-600">
            <ClipboardEdit className="size-4" />
            Request Management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#172033] sm:text-3xl">
            Edit Donation Request
          </h1>

          <p className="mt-1.5 text-sm leading-6 text-slate-500">
            Update the information in your donation request.
            Make sure the details are accurate.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            router.push(
              profile.role === "admin"
                ? "/dashboard/all-blood-donation-request"
                : "/dashboard/my-donation-requests"
            )
          }
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 sm:self-auto"
        >
          <ArrowLeft className="size-4" />
          Back to Requests
        </button>
      </div>

      {/* Dark information banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#172033] px-5 py-6 shadow-sm sm:px-7">
        <div className="pointer-events-none absolute -right-10 -top-20 size-56 rounded-full border border-white/10" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <HeartHandshake className="size-5" />
            </div>

            <div>
              <h2 className="font-bold text-white">
                Keep your request up to date
              </h2>

              <p className="mt-1 max-w-xl text-sm leading-6 text-slate-300">
                Accurate donation details help potential donors
                understand your needs and respond appropriately.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200">
            <ShieldCheck className="size-4 text-emerald-400" />
            Secure update
          </div>
        </div>
      </section>

      {/* Request summary */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <Droplet className="size-5" />
          </div>

          <div>
            <h3 className="font-bold text-[#172033]">
              Current Request
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Request information loaded for editing
            </p>
          </div>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:px-6">
          <div className="rounded-xl border border-rose-100 bg-rose-50/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Droplet className="size-4 text-rose-600" />
              Blood Group
            </div>

            <p className="mt-2 text-xl font-bold text-[#e50920]">
              {doc.bloodGroup}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <CalendarDays className="size-4" />
              Donation Date
            </div>

            <p className="mt-2 text-lg font-bold text-[#172033]">
              {doc.donationDate || "Not specified"}
            </p>
          </div>
        </div>
      </section>

      {/* Form */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <ClipboardEdit className="size-5" />
          </div>

          <div>
            <h3 className="font-bold text-[#172033]">
              Update Request Details
            </h3>

            <p className="mt-0.5 text-xs text-slate-500">
              Edit the fields below and save your changes.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          {submitErr ? (
            <div className="mb-5">
              <ErrorBanner message={submitErr} />
            </div>
          ) : null}

          <RequestForm
            profile={profile}
            initial={doc}
            submitLabel="Update Donation Request"
            busy={busy}
            onSubmit={async (v) => {
              setBusy(true);
              setSubmitErr("");

              try {
                await api.patch(
                  `/api/donation-requests/${id}`,
                  v
                );

                toast.success("Donation request updated.");

                router.push(
                  profile.role === "admin"
                    ? "/dashboard/all-blood-donation-request"
                    : "/dashboard/my-donation-requests"
                );
              } catch (e) {
                const msg = errMsg(
                  e,
                  "Could not update request."
                );

                setSubmitErr(msg);
                toast.error(msg);
              } finally {
                setBusy(false);
              }
            }}
          />
        </div>
      </section>

      <p className="px-1 text-xs leading-5 text-slate-400">
        Please review all request information before submitting
        your changes.
      </p>
    </div>
  );
}
