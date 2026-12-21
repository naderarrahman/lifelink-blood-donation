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
  const { profile, ready } = useProfile();
  const router = useRouter();
  const [doc, setDoc] = useState<DonationRequest | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!profile) return;
    api.get<DonationRequest>(`/api/donation-requests/${id}`)
      .then(setDoc).catch((e) => setErr(errMsg(e, "Could not load this request.")));
  }, [profile?.id, id]); // eslint-disable-line
  if (!ready || !profile) return <Spinner label="Loading…" />;
  if (err) return <ErrorBanner message={err} />;
  if (!doc) return <Spinner label="Loading request…" />;
  // Mirror backend update rules (volunteers cannot edit; only owner or admin may) — direct-URL access must not render the form.
  const canEdit = profile.role !== "volunteer" && (profile.role === "admin" || doc.requesterId === profile.id);
  if (!canEdit) return <div className="mx-auto max-w-3xl"><ErrorBanner message="You do not have permission to edit this request." /></div>;
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">Edit donation request</h1>
      <div className="mt-6 rounded-xl border border-border bg-card p-6">
        <RequestForm profile={profile} initial={doc} submitLabel="Update Donation Request" busy={busy} onSubmit={async (v) => {
          setBusy(true); setErr("");
          try { await api.patch(`/api/donation-requests/${id}`, v); router.push(profile.role === "admin" ? "/dashboard/all-blood-donation-request" : "/dashboard/my-donation-requests"); }
          catch (e) { setErr(errMsg(e, "Could not update request.")); } finally { setBusy(false); }
        }} />
        {err ? <div className="mt-4"><ErrorBanner message={err} /></div> : null}
      </div>
    </div>
  );
}
