"use client";
import { useState } from "react";
import { MapPin, Printer, Search } from "lucide-react";
import {api, errMsg } from "@/lib/api";
import { BLOOD_GROUPS, type DonorHit } from "@/lib/types";
import { LocationSelects } from "@/components/LocationSelects";
import { BloodBadge, EmptyState, ErrorBanner, Field, Spinner, inputCls } from "@/components/ui";
import { Button } from "@/components/ui/button";

export default function SearchDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [results, setResults] = useState<DonorHit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const q = new URLSearchParams();
      if (bloodGroup) q.set("bloodGroup", bloodGroup);
      if (district) q.set("district", district);
      if (upazila) q.set("upazila", upazila);
      setResults(await api.publicGet<DonorHit[]>(`/api/donors/search?${q}`));
    } catch (ex) { setErr(errMsg(ex, "Search failed.")); setResults(null); }
    finally { setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-heading text-3xl font-extrabold">Search donors</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">Find active donors by blood group and location. No results are shown until you search.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6">
        {err ? <ErrorBanner message={err} /> : null}
        <Field label="Blood group" htmlFor="sd-blood">
          <select id="sd-blood" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className={inputCls}>
            <option value="">Any blood group</option>
            {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </Field>
        <LocationSelects district={district} upazila={upazila} idPrefix="sd" onDistrict={setDistrict} onUpazila={setUpazila} />
        <Button type="submit" disabled={busy}><Search className="size-4" aria-hidden /> {busy ? "Searching…" : "Search"}</Button>
      </form>
      <div className="mt-8">
        {busy ? <Spinner label="Searching donors…" /> : results === null ? (
          <EmptyState title="Use the form above to search" body="Matching donors will appear here after you submit." />
        ) : results.length === 0 ? (
          <EmptyState title="No donors found" body="Try broadening the blood group or location filters." />
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="font-heading font-bold">{results.length} donor{results.length === 1 ? "" : "s"} found</p>
              <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="size-4" aria-hidden /> Print / Save PDF</Button>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((d) => (
                <article key={d.id} className="flex h-full flex-col items-center rounded-xl border border-border bg-card p-5 text-center">
                  {d.avatar ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={d.avatar} alt="" className="size-20 rounded-full object-cover" /> : <span className="flex size-20 items-center justify-center rounded-full bg-accent font-heading text-2xl font-extrabold text-accent-foreground" aria-hidden>{d.name?.[0] ?? "?"}</span>}
                  <h2 className="mt-3 font-heading font-bold">{d.name}</h2>
                  <p className="mt-1"><BloodBadge group={d.bloodGroup} /></p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-4" aria-hidden />{d.upazila}, {d.district}</p>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
