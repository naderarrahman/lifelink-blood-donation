"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Eye, MapPin, Pencil, Trash2 } from "lucide-react";
import {api, errMsg } from "@/lib/api";
import type { DonationRequest, Profile } from "@/lib/types";
import { BloodBadge, EmptyState, Modal, StatusBadge } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

interface Props { items: DonationRequest[]; profile: Profile; mode: "mine" | "all"; onChanged?: () => void }
export function RequestTable({ items, profile, mode, onChanged }: Props) {
  const router = useRouter();
  const [toDelete, setToDelete] = useState<DonationRequest | null>(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const isVolunteer = profile.role === "volunteer";
  const act = async (id: string, fn: () => Promise<unknown>, successMsg: string) => {
    setBusy(id); setErr("");
    try { await fn(); toast.success(successMsg); onChanged?.(); }
    catch (e) { const msg = errMsg(e, "Action failed"); setErr(msg); toast.error(msg); }
    finally { setBusy(""); }
  };
  const statusLabel: Record<string, string> = {
    inprogress: "Donation request marked as in progress.",
    done: "Donation request marked as done.",
    canceled: "Donation request canceled.",
  };
  const setStatus = (r: DonationRequest, status: string) =>
    act(r.id, () => api.patch(`/api/donation-requests/${r.id}/status`, { status }), statusLabel[status] ?? "Status updated.");
  if (!items.length) return <EmptyState title="No donation requests found" body="Try a different status filter, or create a new request." />;
  return (
    <div>
      {err ? <p role="alert" className="mb-3 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">{err}</p> : null}
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="bg-secondary text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3">Recipient</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Date &amp; Time</th>
              <th className="px-4 py-3">Blood</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Donor</th><th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((r) => {
              const own = r.requesterId === profile.id;
              const canManage = !isVolunteer && (own || profile.role === "admin");
              return (
                <tr key={r.id} className="border-t border-border align-top hover:bg-muted/50">
                  <td className="px-4 py-3 font-medium">{r.recipientName}</td>
                  <td className="px-4 py-3"><span className="inline-flex items-center gap-1"><MapPin className="size-4 text-[#881337] dark:text-rose-300" aria-hidden />{r.recipientUpazila}, {r.recipientDistrict}</span></td>
                  <td className="px-4 py-3 tabular-nums">
                    <span className="flex items-center gap-1"><Calendar className="size-4" aria-hidden />{r.donationDate}</span>
                    <span className="flex items-center gap-1 text-muted-foreground"><Clock className="size-4" aria-hidden />{r.donationTime}</span>
                  </td>
                  <td className="px-4 py-3"><BloodBadge group={r.bloodGroup} /></td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3">{r.status === "inprogress" && r.donor ? <span>{r.donor.name}<br /><span className="text-xs text-muted-foreground">{r.donor.email}</span></span> : <span className="text-muted-foreground">—</span>}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link href={`/donation-requests/${r.id}`} aria-label={`View request for ${r.recipientName}`} className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-card px-2.5 text-xs font-medium hover:bg-secondary"><Eye className="size-3.5" aria-hidden />View</Link>
                      {canManage ? <button onClick={() => router.push(`/dashboard/my-donation-requests/${r.id}/edit`)} className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-card px-2.5 text-xs font-medium hover:bg-secondary"><Pencil className="size-3.5" aria-hidden />Edit</button> : null}
                      {canManage ? <button onClick={() => setToDelete(r)} className="inline-flex h-8 items-center gap-1 rounded-md border border-red-200 bg-card px-2.5 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900/60 dark:text-red-300 dark:hover:bg-red-950/50"><Trash2 className="size-3.5" aria-hidden />Delete</button> : null}
                      {r.status === "pending" && (isVolunteer || profile.role === "admin") ? <Button size="sm" disabled={busy === r.id} onClick={() => setStatus(r, "inprogress")}>Start</Button> : null}
                      {r.status === "inprogress" && (canManage || isVolunteer) ? <><Button size="sm" disabled={busy === r.id} onClick={() => setStatus(r, "done")}>Done</Button>{canManage ? <Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => setStatus(r, "canceled")}>Cancel</Button> : null}</> : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Modal open={!!toDelete} title="Delete donation request?" onClose={() => setToDelete(null)}>
        <p className="text-sm text-muted-foreground">Delete the request for <strong className="text-foreground">{toDelete?.recipientName}</strong>? This cannot be undone.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setToDelete(null)}>Cancel</Button>
          <Button className="bg-red-700 hover:bg-red-800" disabled={busy === toDelete?.id} onClick={async () => { if (!toDelete) return; await act(toDelete.id, () => api.del(`/api/donation-requests/${toDelete.id}`), "Donation request deleted."); setToDelete(null); }}>Delete</Button>
        </div>
      </Modal>
      <span className="sr-only">{mode}</span>
    </div>
  );
}
export function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-center gap-2">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</Button>
      <span className="text-sm tabular-nums">Page {page} of {pages}</span>
      <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onPage(Math.min(pages, page + 1))}>Next</Button>
    </nav>
  );
}
export const STATUS_FILTERS = ["", "pending", "inprogress", "done", "canceled"] as const;
