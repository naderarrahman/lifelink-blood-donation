"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, errMsg } from "@/lib/api";
import { useDashboardProfile } from "@/components/hooks";
import { Pagination, RequestTable, STATUS_FILTERS } from "@/components/RequestTable";
import { ErrorBanner, Spinner } from "@/components/ui";
import { DashboardLoadingFrame } from "@/components/DashboardLoadingFrame";
import type { DonationRequest, Paged } from "@/lib/types";

export function AllRequestsClient() {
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
  const canViewAll = profile?.role === "admin" || profile?.role === "volunteer";
  // Redirect only after the authoritative profile settles — never on a still-defaulting session role.
  useEffect(() => {
    if (profileSettled && profile && !canViewAll) router.replace("/dashboard");
  }, [profile, profileSettled, canViewAll, router]);
  // Single fetch path (F07 pattern): loading is derived (loadedKey != current fetch key), so
  // filter/page changes refetch with a spinner; the sequence guard drops out-of-order responses.
  const fetchKey = `${profile?.id ?? ""}|${profile?.role ?? ""}|${profileSettled ? "settled" : "pending"}|${page}|${status}|${reloadNonce}`;
  const loading = loadedKey !== fetchKey;
  useEffect(() => {
    if (!profile || !profileSettled || !canViewAll) return;
    const seq = ++seqRef.current;
    const key = fetchKey;
    let alive = true;
    const q = new URLSearchParams({ page: String(page), limit: "10" });
    if (status) q.set("status", status);
    api.get<Paged<DonationRequest>>(`/api/dashboard/all-requests?${q}`)
      .then((d) => {
        if (!alive || seq !== seqRef.current) return;
        setItems(d.items); setPages(d.pagination.pages); setErr(""); setLoadedKey(key);
        // Clamp: e.g. transitioning the last filtered row off a later page moves back a page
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
  // Table status actions reload by bumping the nonce from the event handler (clamp re-applies).
  const reload = useCallback(() => setReloadNonce((n) => n + 1), []);
  if (!ready || !profile || !profileSettled) return <DashboardLoadingFrame />;
  if (!canViewAll) return <DashboardLoadingFrame />;
  // Initial data load: one centered frame. Later filter/pagination
  // refetches keep the heading/controls (reserved region below).
  if (loading && loadedKey === null) return <DashboardLoadingFrame />;
  return (
    <div>
      <p className="text-sm text-muted-foreground">{profile.role === "volunteer" ? "As a volunteer you can filter requests and update status only (pending → inprogress → done)." : "Full management across all users' requests."}</p>
      <div className="mt-4 flex items-center gap-3">
        <label htmlFor="ar-status" className="text-sm font-medium">Filter by status</label>
        <select id="ar-status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="h-10 w-48 rounded-md border border-input bg-card px-3 text-sm text-foreground">
          {STATUS_FILTERS.map((s) => <option key={s || "all"} value={s}>{s ? s[0].toUpperCase() + s.slice(1) : "All statuses"}</option>)}
        </select>
      </div>
      <div className="mt-4">
        {loading ? <div className="flex min-h-64 items-center justify-center"><Spinner label="Loading requests…" /></div> : err ? <ErrorBanner message={err} /> : <RequestTable items={items} profile={profile} mode="all" onChanged={reload} />}
        {!loading && !err ? <Pagination page={page} pages={pages} onPage={setPage} /> : null}
      </div>
    </div>
  );
}
