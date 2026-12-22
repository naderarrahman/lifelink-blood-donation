"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
  const canCreate = profile?.role === "donor" || profile?.role === "admin";
  // VOL-03: volunteers (and any non-donor/admin) must not reach the create form via direct URL (M12 backend also rejects with 403).
  useEffect(() => {
    if (profileSettled && profile && !canCreate) router.replace("/dashboard");
  }, [profile, profileSettled, canCreate, router]);
  if (!ready || !profile || !profileSettled) return <DashboardLoadingFrame />;
  if (!canCreate) return <DashboardLoadingFrame />;
  const blocked = profile.status === "blocked";
  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-sm text-muted-foreground">New requests start as <strong>pending</strong>. Blocked accounts cannot create requests.</p>
      <div className="mt-6 rounded-xl border border-border bg-card p-6">
        {err ? <div className="mb-4"><ErrorBanner message={err} /></div> : null}
        {ok ? <div className="mb-4"><SuccessBanner message={ok} /></div> : null}
        {blocked ? (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">Your account is blocked, so you cannot create a donation request. Please contact an administrator.</p>
        ) : (
          <RequestForm profile={profile} submitLabel="Request" busy={busy} onSubmit={async (v) => {
            setBusy(true); setErr("");
            try {
              await api.post("/api/donation-requests", v);
              setOk("Request created and now pending.");
              toast.success("Donation request created.");
              setTimeout(() => router.push("/dashboard/my-donation-requests"), 600);
            } catch (e) {
              const msg = errMsg(e, "Could not create request.");
              setErr(msg);
              toast.error(msg);
            } finally { setBusy(false); }
          }} />
        )}
      </div>
    </div>
  );
}
