"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, errMsg } from "@/lib/api";
import { useDashboardProfile } from "@/components/hooks";
import { Pagination, RequestTable, STATUS_FILTERS } from "@/components/RequestTable";
import { ErrorBanner, Spinner, inputCls } from "@/components/ui";
import { DashboardLoadingFrame } from "@/components/DashboardLoadingFrame";
import type { DonationRequest, Paged } from "@/lib/types";

export function MyRequestsClient() {
  const { profile, ready, profileSettled } = useDashboardProfile();
  const router = useRouter();
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [status, setStatus] = useState("");
  const [err, setErr] = useState("");
  const [reloadNonce, setReloadNonce] = useState(0);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const seqRef = useRef(0);
  const isVolunteer = profile?.role === "volunteer";
  // G5: volunteers have no My Requests page (nav already hides it) — redirect direct visits
  // only after the authoritative profile settles, never on a still-defaulting session role.
  useEffect(() => {
    if (profileSettled && profile && isVolunteer) router.replace("/dashboard");
  }, [profile, profileSettled, isVolunteer, router]);
  // Single fetch path (G3): loading is derived (loadedKey != current fetch key), so page/filter
  // changes show a spinner without synchronous setState in the effect; the sequence guard
  // drops out-of-order responses so stale data never overwrites newer results.
  const fetchKey = `${profile?.id ?? ""}|${page}|${status}|${reloadNonce}`;
  const loading = loadedKey !== fetchKey;
  useEffect(() => {
    if (!profile || profile.role === "volunteer" || !profileSettled) return;
    const seq = ++seqRef.current;
    const key = fetchKey;
    let alive = true;
    const q = new URLSearchParams({ page: String(page), limit: "10" });
    if (status) q.set("status", status);
    api.get<Paged<DonationRequest>>(`/api/dashboard/my-requests?${q}`)
      .then((d) => {
        if (!alive || seq !== seqRef.current) return;
        setItems(d.items); setPages(d.pagination.pages); setErr(""); setLoadedKey(key);
        // G2: clamp after deletion etc. — current page beyond the last valid page moves back
        // (pages is always >= 1 server-side, so zero-results safely clamps to page 1).
        const lastValid = Math.max(1, d.pagination.pages);
        if (page > lastValid) setPage(lastValid);
      })
      .catch((e) => {
        if (!alive || seq !== seqRef.current) return;
        setErr(errMsg(e, "Could not load requests.")); setLoadedKey(key);
      });
    return () => { alive = false; };
  }, [profile?.id, profile?.role, profileSettled, page, status, reloadNonce, fetchKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // Table actions (delete/status) reload by bumping the nonce from the event handler.
  const reload = useCallback(() => setReloadNonce((n) => n + 1), []);
  if (!ready || !profile || !profileSettled) return <DashboardLoadingFrame />;
  if (isVolunteer) return <DashboardLoadingFrame />;
  // Initial data load: one centered frame. Later filter/pagination
  // refetches keep the heading/controls (reserved region below).
  if (loading && loadedKey === null) return <DashboardLoadingFrame />;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="mr-status" className="text-sm font-medium">Filter by status</label>
        <select id="mr-status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="h-10 w-48 rounded-md border border-input bg-card px-3 text-sm text-foreground">
          {STATUS_FILTERS.map((s) => <option key={s || "all"} value={s}>{s ? s[0].toUpperCase() + s.slice(1) : "All statuses"}</option>)}
        </select>
      </div>
      <div className="mt-4">
        {loading ? <div className="flex min-h-64 items-center justify-center"><Spinner label="Loading requests…" /></div> : err ? <ErrorBanner message={err} /> : <RequestTable items={items} profile={profile} mode="mine" onChanged={reload} />}
        {!loading && !err ? <Pagination page={page} pages={pages} onPage={setPage} /> : null}
      </div>
      <span className="sr-only">{inputCls}</span>
    </div>
  );
}
