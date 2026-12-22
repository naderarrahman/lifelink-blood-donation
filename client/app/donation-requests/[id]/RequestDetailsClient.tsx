"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Calendar, Clock, Droplet, HeartHandshake, MapPin } from "lucide-react";
import { api, errMsg } from "@/lib/api";
import { useRequireAuth } from "@/components/hooks";
import { BloodBadge, ErrorBanner, Field, Modal, Spinner, StatusBadge, SuccessBanner, inputCls, readOnlyCls } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { DonationRequest } from "@/lib/types";

export function RequestDetailsClient() {
  const { id } = useParams<{ id: string }>();
  const { profile, ready, profileSettled } = useRequireAuth();
  const [reqDoc, setReqDoc] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [modal, setModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const load = async () => {
    try { const d = await api.get<DonationRequest>(`/api/donation-requests/${id}`); setReqDoc(d); }
    catch (e) { setErr(errMsg(e, "Could not load this request.")); }
    finally { setLoading(false); }
  };
  useEffect(() => { if (profile) load(); }, [profile?.id]); // eslint-disable-line
  // Fail closed on the Donate action: don't render the page actions until the authoritative role has settled.
  if (!ready || !profile || !profileSettled) return <Spinner label="Checking your session…" />;
  if (loading) return <Spinner label="Loading request…" />;
  if (!reqDoc) return <div className="mx-auto max-w-3xl px-4 py-12">{err ? <ErrorBanner message={err} /> : null}</div>;
  const own = reqDoc.requesterId === profile!.id;
  const blocked = profile!.status === "blocked";
  // VOL-03/DONOR-08: Donate/claim is a donor action (admin retains it per M12); never offer it to volunteers.
  const canDonate = profile!.role === "donor" || profile!.role === "admin";
  const confirm = async () => {
    setBusy(true); setErr("");
    try {
      const d = await api.post<DonationRequest>(`/api/donation-requests/${id}/claim`);
      setReqDoc(d); setModal(false);
      setDone("Thank you! This request is now in progress with you as the donor.");
      toast.success("Thank you! You have claimed this donation request.");
    } catch (e) {
      const msg = errMsg(e, "Could not confirm donation.");
      setErr(msg);
      toast.error(msg);
    } finally { setBusy(false); }
  };
  const rows: [string, React.ReactNode][] = [
    ["Recipient", reqDoc.recipientName],
    ["Blood group", <BloodBadge key="b" group={reqDoc.bloodGroup} />],
    ["Status", <StatusBadge key="s" status={reqDoc.status} />],
    ["Location", `${reqDoc.recipientUpazila}, ${reqDoc.recipientDistrict}`],
    ["Hospital", reqDoc.hospitalName],
    ...(reqDoc.fullAddress ? [["Full address", reqDoc.fullAddress] as [string, React.ReactNode]] : []),
    ["Donation date", reqDoc.donationDate],
    ["Donation time", reqDoc.donationTime],
    ["Requester", reqDoc.requesterEmail ? `${reqDoc.requesterName} (${reqDoc.requesterEmail})` : reqDoc.requesterName],
  ];
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="flex flex-wrap items-center gap-3 font-heading text-3xl font-extrabold">Donation request <StatusBadge status={reqDoc.status} /></h1>
      {err ? <div className="mt-4"><ErrorBanner message={err} /></div> : null}
      {done ? <div className="mt-4"><SuccessBanner message={done} /></div> : null}
      <div className="mt-6 rounded-xl border border-border bg-card p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          {rows.map(([k, v]) => <div key={k}><dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{k}</dt><dd className="mt-1 text-sm font-medium">{v}</dd></div>)}
        </dl>
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Request message</p>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{reqDoc.requestMessage}</p>
        </div>
        {reqDoc.status === "inprogress" && reqDoc.donor ? (
          <p className="mt-5 flex items-center gap-2 rounded-md bg-sky-50 px-3 py-2 text-sm text-sky-900 dark:bg-sky-950/50 dark:text-sky-200"><HeartHandshake className="size-4" aria-hidden /> Donor: {reqDoc.donor.name} ({reqDoc.donor.email})</p>
        ) : null}
        <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1"><MapPin className="size-4" aria-hidden />{reqDoc.hospitalName}</span>
          <span className="inline-flex items-center gap-1 tabular-nums"><Calendar className="size-4" aria-hidden />{reqDoc.donationDate}</span>
          <span className="inline-flex items-center gap-1 tabular-nums"><Clock className="size-4" aria-hidden />{reqDoc.donationTime}</span>
        </p>
        {reqDoc.status === "pending" && !own && canDonate ? (
          <div className="mt-6">
            <Button onClick={() => setModal(true)} disabled={blocked}><Droplet className="size-4" aria-hidden /> Donate</Button>
            {blocked ? <p className="mt-2 text-sm font-medium text-red-700 dark:text-red-400">Your account is blocked, so you cannot claim donations.</p> : null}
            {own ? <p className="mt-2 text-sm text-muted-foreground">This is your own request.</p> : null}
          </div>
        ) : reqDoc.status === "pending" && own ? <p className="mt-6 text-sm text-muted-foreground">This is your own request — another donor needs to claim it.</p> : null}
      </div>
      <Modal open={modal} title="Confirm Blood Donation" onClose={() => setModal(false)}>
        <p className="text-sm text-muted-foreground">Confirm that you will donate for <strong className="text-foreground">{reqDoc.recipientName}</strong> ({reqDoc.bloodGroup}) at {reqDoc.hospitalName}.</p>
        <div className="mt-4 space-y-4">
          <Field label="Donor name" htmlFor="dn-name"><input id="dn-name" readOnly value={profile!.name} className={cn(inputCls, readOnlyCls)} /></Field>
          <Field label="Donor email" htmlFor="dn-email"><input id="dn-email" readOnly value={profile!.email} className={cn(inputCls, readOnlyCls)} /></Field>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={confirm} disabled={busy}>{busy ? "Confirming…" : "Confirm"}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
