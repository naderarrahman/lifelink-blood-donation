"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Droplet, HandCoins, Users } from "lucide-react";
import {api, errMsg } from "@/lib/api";
import { useDashboardProfile } from "@/components/hooks";
import { RequestTable } from "@/components/RequestTable";
import { ErrorBanner, Spinner } from "@/components/ui";
import { DashboardLoadingFrame } from "@/components/DashboardLoadingFrame";
import { Button } from "@/components/ui/button";
import type { AdminStats, DonationRequest } from "@/lib/types";

export default function DashboardHome() {
  const { profile, ready, profileSettled } = useDashboardProfile();
  const [recent, setRecent] = useState<DonationRequest[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [err, setErr] = useState("");
  const role = profile?.role;
  const load = async () => {
    if (!profile) return; setLoading(true);
    try {
      if (role === "donor") setRecent(await api.get<DonationRequest[]>("/api/dashboard/recent"));
      else { setStats(await api.get<AdminStats>("/api/dashboard/stats")); setRecent([]); }
    } catch (e) { setErr(errMsg(e, "Could not load dashboard.")); } finally { setLoading(false); setHasLoaded(true); }
  };
  useEffect(() => { if (profile && profileSettled) load(); }, [profile?.id, role, profileSettled]); // eslint-disable-line
  // Defense-in-depth alongside DashboardShell's settled gate: no role-specific content
  // (donor recent vs admin/volunteer stats) renders until the authoritative profile settles.
  if (!ready || !profile || !profileSettled) return <DashboardLoadingFrame label="Loading dashboard…" />;
  // Initial data load: one centered frame instead of heading-then-spinner.
  // After the first attempt settles, refetches keep the heading (below).
  if (loading && !hasLoaded) return <DashboardLoadingFrame />;
  const maxDay = Math.max(1, ...(stats?.dailyLast30.map((d) => d.count) ?? [1]));
  return (
    <div>
      {err ? <ErrorBanner message={err} /> : null}
      {loading ? <div className="flex min-h-64 items-center justify-center"><Spinner label="Loading…" /></div> : profile.role === "donor" ? (
        <>
          {recent.length > 0 ? (
            <section aria-labelledby="recent" className="mt-6">
              <h2 id="recent" className="font-heading text-lg font-bold">Your 3 most recent donation requests</h2>
              <div className="mt-3"><RequestTable items={recent} profile={profile} mode="mine" onChanged={load} /></div>
              <Link href="/dashboard/my-donation-requests" className="mt-4 inline-block"><Button variant="outline">View my all request</Button></Link>
            </section>
          ) : err ? null : (
            // Empty state only after a successful zero-result response — never on fetch failure (G4).
            <div className="mt-6 rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center">
              <p className="font-heading font-bold">You have not created a donation request yet</p>
              <p className="mt-1 text-sm text-muted-foreground">When you do, your three most recent requests will appear here.</p>
              <Link href="/dashboard/create-donation-request" className="mt-4 inline-block"><Button>Create a request</Button></Link>
            </div>
          )}
        </>
      ) : stats ? (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Users, label: "Total Users", value: stats.totalUsers },
              { icon: HandCoins, label: "Total Funding", value: `$${stats.totalFunding.toFixed(2)}` },
              { icon: Droplet, label: "Total Blood Donation Requests", value: stats.totalRequests },
            ].map((c) => (
              <div key={c.label} className="flex h-full items-center gap-4 rounded-xl border border-border bg-card p-5">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"><c.icon className="size-6" aria-hidden /></span>
                <div><p className="font-heading text-2xl font-extrabold tabular-nums">{c.value}</p><p className="text-sm text-muted-foreground">{c.label}</p></div>
              </div>
            ))}
          </div>
          <section aria-labelledby="chart" className="mt-6 rounded-xl border border-border bg-card p-6">
            <h2 id="chart" className="font-heading text-lg font-bold">Donation requests — last 30 days</h2>
            <div className="mt-4 space-y-1.5" role="img" aria-label={`Daily request counts, busiest day ${maxDay}`}>
              {stats.dailyLast30.map((d) => (
                <div key={d.date} className="flex items-center gap-2 text-xs tabular-nums">
                  <span className="w-20 shrink-0 text-muted-foreground">{d.date.slice(5)}</span>
                  <span className="h-3 rounded bg-primary/85" style={{ width: `${Math.max(2, (d.count / maxDay) * 70)}%` }} aria-hidden />
                  <span className="font-semibold">{d.count}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 flex flex-wrap gap-2 text-xs">
              {Object.entries(stats.byStatus).map(([k, v]) => <span key={k} className="rounded-full border border-border bg-secondary px-2.5 py-1 font-semibold capitalize">{k}: {v}</span>)}
            </p>
            <Link href="/dashboard/all-blood-donation-request" className="mt-4 inline-block"><Button variant="outline">View all blood donation requests</Button></Link>
          </section>
        </>
      ) : null}
    </div>
  );
}
