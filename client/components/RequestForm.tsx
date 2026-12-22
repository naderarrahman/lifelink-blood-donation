"use client";
import { useState } from "react";
import { BLOOD_GROUPS, type DonationRequest, type Profile } from "@/lib/types";
import { LocationSelects } from "@/components/LocationSelects";
import { Field, inputCls, readOnlyCls } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type RequestFormValues = Omit<DonationRequest, "id" | "requesterId" | "requesterName" | "requesterEmail" | "status" | "donor">;
export function RequestForm({ profile, initial, submitLabel, onSubmit, busy }: {
  profile: Profile; initial?: Partial<DonationRequest>; submitLabel: string; busy?: boolean;
  onSubmit: (v: RequestFormValues) => void;
}) {
  const [f, setF] = useState<RequestFormValues>({
    recipientName: initial?.recipientName ?? "", recipientDistrict: initial?.recipientDistrict ?? "",
    recipientUpazila: initial?.recipientUpazila ?? "", hospitalName: initial?.hospitalName ?? "",
    fullAddress: initial?.fullAddress ?? "", bloodGroup: initial?.bloodGroup ?? "",
    donationDate: initial?.donationDate ?? "", donationTime: (initial?.donationTime ?? "").slice(0, 5),
    requestMessage: initial?.requestMessage ?? "",
  });
  const set = (k: keyof RequestFormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((v) => ({ ...v, [k]: e.target.value }));
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(f); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Requester name" htmlFor="rf-rname"><input id="rf-rname" readOnly value={profile.name} className={cn(inputCls, readOnlyCls)} /></Field>
        <Field label="Requester email" htmlFor="rf-remail"><input id="rf-remail" readOnly value={profile.email} className={cn(inputCls, readOnlyCls)} /></Field>
      </div>
      <Field label="Recipient name" htmlFor="rf-recipient"><input id="rf-recipient" required value={f.recipientName} onChange={set("recipientName")} className={inputCls} /></Field>
      <LocationSelects district={f.recipientDistrict} upazila={f.recipientUpazila} idPrefix="rf" labels={["Recipient district", "Recipient upazila"]}
        onDistrict={(v) => setF((x) => ({ ...x, recipientDistrict: v }))} onUpazila={(v) => setF((x) => ({ ...x, recipientUpazila: v }))} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Hospital name" htmlFor="rf-hospital"><input id="rf-hospital" required value={f.hospitalName} onChange={set("hospitalName")} className={inputCls} placeholder="e.g. Dhaka Medical College Hospital" /></Field>
        <Field label="Full address" htmlFor="rf-address"><input id="rf-address" required value={f.fullAddress} onChange={set("fullAddress")} className={inputCls} placeholder="Road, area" /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Blood group" htmlFor="rf-blood">
          <select id="rf-blood" required value={f.bloodGroup} onChange={set("bloodGroup")} className={inputCls}>
            <option value="">Select</option>{BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </Field>
        <Field label="Donation date" htmlFor="rf-date"><input id="rf-date" type="date" required value={f.donationDate} onChange={set("donationDate")} className={inputCls} /></Field>
        <Field label="Donation time" htmlFor="rf-time"><input id="rf-time" type="time" required value={f.donationTime} onChange={set("donationTime")} className={inputCls} /></Field>
      </div>
      <Field label="Request message" htmlFor="rf-msg" hint="Explain why blood is needed, urgency, and any patient details the donor should know.">
        <textarea id="rf-msg" required rows={4} minLength={10} value={f.requestMessage} onChange={set("requestMessage")} className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      </Field>
      <Button type="submit" disabled={busy} className="w-full sm:w-auto">{busy ? "Saving…" : submitLabel}</Button>
    </form>
  );
}
