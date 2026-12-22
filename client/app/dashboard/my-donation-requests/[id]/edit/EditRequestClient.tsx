"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
    if (profileSettled && profile && isVolunteer) router.replace("/dashboard");
  }, [profile, profileSettled, isVolunteer, router]);
  useEffect(() => {
    if (!profile || !profileSettled || profile.role === "volunteer") return;
    api.get<DonationRequest>(`/api/donation-requests/${id}`)
      .then(setDoc).catch((e) => setLoadErr(errMsg(e, "Could not load this request.")));
  }, [profile?.id, profile?.role, profileSettled, id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ready || !profile || !profileSettled) return <DashboardLoadingFrame />;
  // VOL-03: volunteers redirect to /dashboard rather than rendering an inline authorization error.
  if (isVolunteer) return <DashboardLoadingFrame />;
  if (loadErr) return <ErrorBanner message={loadErr} />;
  if (!doc) return <DashboardLoadingFrame label="Loading request…" />;
  // Mirror backend update rules (volunteers already excluded above; only owner or admin may) — direct-URL access must not render the form.
  const canEdit = profile.role === "admin" || doc.requesterId === profile.id;
  if (!canEdit) return <div className="mx-auto max-w-3xl"><ErrorBanner message="You do not have permission to edit this request." /></div>;
  // REQ-03: blocked accounts get no actionable form (backend also rejects PATCH with 403).
  if (profile.status === "blocked") {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="rounded-xl border border-border bg-card p-6">
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">Your account is blocked, so you cannot edit this request. Please contact an administrator.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-xl border border-border bg-card p-6">
        {/* Submit errors render inside the page (create-page pattern) so the filled form survives a failed PATCH. */}
        {submitErr ? <div className="mb-4"><ErrorBanner message={submitErr} /></div> : null}
        <RequestForm profile={profile} initial={doc} submitLabel="Update Donation Request" busy={busy} onSubmit={async (v) => {
          setBusy(true); setSubmitErr("");
          try {
            await api.patch(`/api/donation-requests/${id}`, v);
            toast.success("Donation request updated.");
            router.push(profile.role === "admin" ? "/dashboard/all-blood-donation-request" : "/dashboard/my-donation-requests");
          } catch (e) {
            const msg = errMsg(e, "Could not update request.");
            setSubmitErr(msg);
            toast.error(msg);
          } finally { setBusy(false); }
        }} />
      </div>
    </div>
  );
}
