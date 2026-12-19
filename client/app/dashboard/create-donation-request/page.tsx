"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {api, errMsg } from "@/lib/api";
import { useProfile } from "@/components/hooks";
import { RequestForm } from "@/components/RequestForm";
import { ErrorBanner, Spinner, SuccessBanner } from "@/components/ui";

export default function CreateRequestPage() {
  const { profile, ready } = useProfile();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  if (!ready || !profile) return <Spinner label="Loading…" />;
  const blocked = profile.status === "blocked";
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">Create a blood donation request</h1>
      <p className="mt-1 text-sm text-muted-foreground">New requests start as <strong>pending</strong>. Blocked accounts cannot create requests.</p>
      <div className="mt-6 rounded-xl border border-border bg-card p-6">
        {err ? <div className="mb-4"><ErrorBanner message={err} /></div> : null}
        {ok ? <div className="mb-4"><SuccessBanner message={ok} /></div> : null}
        {blocked ? (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">Your account is blocked, so you cannot create a donation request. Please contact an administrator.</p>
        ) : (
          <RequestForm profile={profile} submitLabel="Request" busy={busy} onSubmit={async (v) => {
            setBusy(true); setErr("");
            try { await api.post("/api/donation-requests", v); setOk("Request created and now pending."); setTimeout(() => router.push("/dashboard/my-donation-requests"), 600); }
            catch (e) { setErr(errMsg(e, "Could not create request.")); } finally { setBusy(false); }
          }} />
        )}
      </div>
    </div>
  );
}
