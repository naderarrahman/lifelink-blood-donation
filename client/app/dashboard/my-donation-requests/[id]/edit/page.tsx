"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {api, errMsg } from "@/lib/api";
import { useProfile } from "@/components/hooks";
import { RequestForm } from "@/components/RequestForm";
import { ErrorBanner, Spinner } from "@/components/ui";
import type { DonationRequest } from "@/lib/types";

export default function EditRequestPage() {
  const { id } = useParams<{ id: string }>();
  const { profile, ready, profileSettled } = useProfile();
  const router = useRouter();
  const [doc, setDoc] = useState<DonationRequest | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [submitErr, setSubmitErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!profile || profile.role === "volunteer") return;
    api.get<DonationRequest>(`/api/donation-requests/${id}`)
      .then(setDoc).catch((e) => setLoadErr(errMsg(e, "Could not load this request.")));
  }, [profile?.id, id]); // eslint-disable-line
  if (!ready || !profile || !profileSettled) return <Spinner label="Loading…" />;
  // VOL-03 fail-closed: volunteers get no edit form via direct URL, before any request data renders.
  if (profile.role === "volunteer") return <div className="mx-auto max-w-3xl"><ErrorBanner message="You do not have permission to edit this request." /></div>;
  if (loadErr) return <ErrorBanner message={loadErr} />;
  if (!doc) return <Spinner label="Loading request…" />;
  // Mirror backend update rules (volunteers already excluded above; only owner or admin may) — direct-URL access must not render the form.
  const canEdit = profile.role === "admin" || doc.requesterId === profile.id;
  if (!canEdit) return <div className="mx-auto max-w-3xl"><ErrorBanner message="You do not have permission to edit this request." /></div>;
  // REQ-03: blocked accounts get no actionable form (backend also rejects PATCH with 403).
  if (profile.status === "blocked") {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">Edit donation request</h1>
        <div className="mt-6 rounded-xl border border-border bg-card p-6">
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">Your account is blocked, so you cannot edit this request. Please contact an administrator.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">Edit donation request</h1>
      <div className="mt-6 rounded-xl border border-border bg-card p-6">
        {/* Submit errors render inside the page (create-page pattern) so the filled form survives a failed PATCH. */}
        {submitErr ? <div className="mb-4"><ErrorBanner message={submitErr} /></div> : null}
        <RequestForm profile={profile} initial={doc} submitLabel="Update Donation Request" busy={busy} onSubmit={async (v) => {
          setBusy(true); setSubmitErr("");
          try { await api.patch(`/api/donation-requests/${id}`, v); router.push(profile.role === "admin" ? "/dashboard/all-blood-donation-request" : "/dashboard/my-donation-requests"); }
          catch (e) { setSubmitErr(errMsg(e, "Could not update request.")); } finally { setBusy(false); }
        }} />
      </div>
    </div>
  );
}
