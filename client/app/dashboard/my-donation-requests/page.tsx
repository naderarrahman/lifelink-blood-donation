"use client";
import { useCallback, useEffect, useState } from "react";
import {api, errMsg } from "@/lib/api";
import { useProfile } from "@/components/hooks";
import { Pagination, RequestTable, STATUS_FILTERS } from "@/components/RequestTable";
import { ErrorBanner, Spinner, inputCls } from "@/components/ui";
import type { DonationRequest, Paged } from "@/lib/types";

export default function MyRequestsPage() {
  const { profile, ready } = useProfile();
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    if (!profile) return;
    try {
      const q = new URLSearchParams({ page: String(page), limit: "10" });
      if (status) q.set("status", status);
      const d = await api.get<Paged<DonationRequest>>(`/api/dashboard/my-requests?${q}`);
      setItems(d.items); setPages(d.pagination.pages); setErr("");
    } catch (e) { setErr(errMsg(e, "Could not load requests.")); } finally { setLoading(false); }
  }, [profile?.id, page, status]); // eslint-disable-line
  useEffect(() => {
    if (!profile) return;
    let alive = true;
    const q = new URLSearchParams({ page: String(page), limit: "10" });
    if (status) q.set("status", status);
    api.get<Paged<DonationRequest>>(`/api/dashboard/my-requests?${q}`)
      .then((d) => { if (!alive) return; setItems(d.items); setPages(d.pagination.pages); setErr(""); })
      .catch((e) => { if (alive) setErr(errMsg(e, "Could not load requests.")); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [profile?.id, page, status]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ready || !profile) return <Spinner label="Loading…" />;
  return (
    <div>
      <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">My donation requests</h1>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label htmlFor="mr-status" className="text-sm font-medium">Filter by status</label>
        <select id="mr-status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="h-10 w-48 rounded-md border border-input bg-white px-3 text-sm">
          {STATUS_FILTERS.map((s) => <option key={s || "all"} value={s}>{s ? s[0].toUpperCase() + s.slice(1) : "All statuses"}</option>)}
        </select>
      </div>
      <div className="mt-4">
        {err ? <ErrorBanner message={err} /> : loading ? <Spinner label="Loading requests…" /> : <RequestTable items={items} profile={profile} mode="mine" onChanged={load} />}
        {!loading && !err ? <Pagination page={page} pages={pages} onPage={setPage} /> : null}
      </div>
      <span className="sr-only">{inputCls}</span>
    </div>
  );
}
