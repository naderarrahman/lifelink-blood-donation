"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Calendar, Clock, Eye, MapPin } from "lucide-react";
import {api, errMsg } from "@/lib/api";
import type { DonationRequest, Paged } from "@/lib/types";
import { BloodBadge, EmptyState, ErrorBanner, Spinner } from "@/components/ui";
import { Button } from "@/components/ui/button";

export default function PublicRequestsPage() {
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  useEffect(() => {
    let alive = true;
    api.publicGet<Paged<DonationRequest>>(`/api/donation-requests/public?page=${page}&limit=12`)
      .then((d) => { if (!alive) return; setItems(d.items); setPages(d.pagination.pages); setErr(""); })
      .catch((e) => { if (alive) setErr(errMsg(e, "Could not load requests.")); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [page]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-extrabold">Pending blood donation requests</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">These patients are waiting right now. Open a request to see the hospital and details — you will need to login to respond.</p>
      <div className="mt-8">
        {err ? <ErrorBanner message={err} /> : loading ? <Spinner label="Loading requests…" /> : items.length === 0 ? (
          <EmptyState title="No pending requests" body="No patient is waiting at the moment. Thank you for checking." />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((r) => (
                <article key={r.id} className="flex h-full flex-col rounded-xl border border-border bg-card p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-heading text-lg font-bold">{r.recipientName}</h2><BloodBadge group={r.bloodGroup} />
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="size-4 text-[#881337] dark:text-rose-300" aria-hidden />{r.recipientUpazila}, {r.recipientDistrict}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm tabular-nums text-muted-foreground"><Calendar className="size-4" aria-hidden />{r.donationDate}<span className="inline-flex items-center gap-1 pl-2"><Clock className="size-4" aria-hidden />{r.donationTime}</span></p>
                  <div className="mt-auto pt-5"><Link href={`/donation-requests/${r.id}`}><Button className="w-full"><Eye className="size-4" aria-hidden /> View Details</Button></Link></div>
                </article>
              ))}
            </div>
            {pages > 1 ? (
              <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                <span className="text-sm tabular-nums">Page {page} of {pages}</span>
                <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </nav>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
