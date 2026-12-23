
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowUpRight,
  Droplet,
  HandCoins,
  Users,
  Activity,
  CalendarDays,
  ClipboardList,
  UserRound,
} from "lucide-react";

import { api, errMsg } from "@/lib/api";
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
  const profileId = profile?.id;

  const load = useCallback(
    async (isActive: () => boolean = () => true) => {
      if (!profileId) return;

      setLoading(true);
      setErr("");

      try {
        if (role === "donor") {
          const data = await api.get<DonationRequest[]>(
            "/api/dashboard/recent"
          );

          if (isActive()) {
            setRecent(data);
          }
        } else {
          const data = await api.get<AdminStats>(
            "/api/dashboard/stats"
          );

          if (isActive()) {
            setStats(data);
            setRecent([]);
          }
        }
      } catch (e) {
        if (isActive()) {
          setErr(errMsg(e, "Could not load dashboard."));
        }
      } finally {
        if (isActive()) {
          setLoading(false);
          setHasLoaded(true);
        }
      }
    },
    [profileId, role]
  );

  useEffect(() => {
    if (!profileId || !profileSettled) return;

    let cancelled = false;

    Promise.resolve().then(() => {
      if (!cancelled) {
        void load(() => !cancelled);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [profileId, profileSettled, load]);

  if (!ready || !profile || !profileSettled) {
    return <DashboardLoadingFrame label="Loading dashboard…" />;
  }

  if (loading && !hasLoaded) {
    return <DashboardLoadingFrame />;
  }

  const maxDay = Math.max(
    1,
    ...(stats?.dailyLast30.map((d) => d.count) ?? [1])
  );

  const statusStyles: Record<string, string> = {
    pending:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900",
    inprogress:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900",
    completed:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900",
    cancelled:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900",
  };

  return (
    <div className="space-y-6 pb-8">
      {err ? <ErrorBanner message={err} /> : null}

      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Spinner label="Loading…" />
        </div>
      ) : profile.role === "donor" ? (
        <>
          <div className="relative overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-white via-rose-50 to-rose-100/70 p-6 dark:border-rose-900/40 dark:from-[#172438] dark:via-[#1b263b] dark:to-[#2b1b2a] sm:p-8">
            <div className="relative z-10 max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:border-rose-900 dark:bg-slate-900/50 dark:text-rose-400">
                <Droplet className="size-3.5" />
                Donor Dashboard
              </span>

              <h1 className="mt-4 font-heading text-2xl font-extrabold tracking-tight text-[#172033] dark:text-white sm:text-3xl">
                Welcome to your dashboard
              </h1>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
                Your recent donation requests and activities will appear here.
                Every donation can make a difference.
              </p>

              <Link
                href="/dashboard/create-donation-request"
                className="mt-5 inline-flex"
              >
                <Button>
                  <Droplet className="mr-2 size-4" />
                  Create Donation Request
                </Button>
              </Link>
            </div>

            <Droplet className="pointer-events-none absolute -bottom-10 -right-5 size-48 rotate-12 fill-rose-500/10 text-rose-500/10 sm:size-64" />
          </div>

          {recent.length > 0 ? (
            <section aria-labelledby="recent">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
                    Your activity
                  </p>

                  <h2
                    id="recent"
                    className="mt-1 font-heading text-xl font-bold text-[#172033] dark:text-white"
                  >
                    Recent Donation Requests
                  </h2>
                </div>

                <Link
                  href="/dashboard/my-donation-requests"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-rose-600 hover:text-rose-700"
                >
                  View all requests
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>

              <RequestTable
                items={recent}
                profile={profile}
                mode="mine"
                onChanged={load}
              />
            </section>
          ) : err ? null : (
            <div className="rounded-3xl border border-dashed border-rose-200 bg-white px-6 py-12 text-center dark:border-rose-900/50 dark:bg-[#172438]">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/40">
                <Droplet className="size-8" />
              </div>

              <h2 className="mt-4 font-heading text-lg font-bold text-[#172033] dark:text-white">
                You have not created a donation request yet
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                When you create a request, your three most recent requests will
                appear here.
              </p>

              <Link
                href="/dashboard/create-donation-request"
                className="mt-5 inline-flex"
              >
                <Button>Create a request</Button>
              </Link>
            </div>
          )}
        </>
      ) : (
        <>
          {/* Admin overview */}
          <section className="relative overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-white via-rose-50 to-[#fff0f2] p-6 dark:border-rose-900/40 dark:from-[#172438] dark:via-[#1b263b] dark:to-[#2a1b2b] sm:p-8">
            <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-3 py-1.5 text-xs font-bold text-rose-600 dark:border-rose-900 dark:bg-slate-900/50 dark:text-rose-400">
                  <Activity className="size-3.5" />
                  Admin Overview
                </div>

                <h1 className="mt-4 font-heading text-2xl font-extrabold tracking-tight text-[#172033] dark:text-white sm:text-3xl">
                  Your Platform at a Glance
                </h1>

                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  Monitor users, donation requests and funding across your
                  LifeLink platform from one place.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link href="/dashboard/all-users">
                  <Button
                    variant="outline"
                    className="border-rose-200 bg-white/80 dark:border-slate-600 dark:bg-slate-900/40"
                  >
                    <Users className="mr-2 size-4" />
                    Manage Users
                  </Button>
                </Link>

                <Link href="/dashboard/all-blood-donation-request">
                  <Button>
                    <ClipboardList className="mr-2 size-4" />
                    View Requests
                  </Button>
                </Link>
              </div>
            </div>

            <Droplet className="pointer-events-none absolute -bottom-12 -right-8 size-52 rotate-12 fill-rose-500/[0.06] text-rose-500/[0.06] sm:size-64" />
          </section>

          {stats ? (
            <>
              {/* Statistics */}
              <section aria-label="Platform statistics">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
                      Platform insights
                    </p>

                    <h2 className="mt-1 font-heading text-xl font-bold text-[#172033] dark:text-white">
                      At a Glance
                    </h2>
                  </div>

                  <span className="hidden items-center gap-1.5 text-xs font-medium text-slate-500 sm:inline-flex dark:text-slate-400">
                    <CalendarDays className="size-3.5" />
                    Overall statistics
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <div className="group relative overflow-hidden rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-blue-900/40 dark:bg-[#172438]">
                    <div className="flex items-start justify-between">
                      <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                        <Users className="size-6" />
                      </div>

                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                        Users
                      </span>
                    </div>

                    <p className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-[#172033] dark:text-white">
                      {stats.totalUsers.toLocaleString()}
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                      Total Registered Users
                    </p>

                    <Users className="absolute -bottom-5 -right-4 size-28 text-blue-500/[0.05] transition-transform duration-300 group-hover:scale-110" />
                  </div>

                  <div className="group relative overflow-hidden rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-emerald-900/40 dark:bg-[#172438]">
                    <div className="flex items-start justify-between">
                      <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                        <HandCoins className="size-6" />
                      </div>

                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                        Funding
                      </span>
                    </div>

                    <p className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-[#172033] dark:text-white">
                      ${stats.totalFunding.toFixed(2)}
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                      Total Platform Funding
                    </p>

                    <HandCoins className="absolute -bottom-5 -right-4 size-28 text-emerald-500/[0.05] transition-transform duration-300 group-hover:scale-110" />
                  </div>

                  <div className="group relative overflow-hidden rounded-2xl border border-rose-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-rose-900/40 dark:bg-[#172438] sm:col-span-2 xl:col-span-1">
                    <div className="flex items-start justify-between">
                      <div className="flex size-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
                        <Droplet className="size-6" />
                      </div>

                      <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
                        Requests
                      </span>
                    </div>

                    <p className="mt-5 font-heading text-3xl font-extrabold tracking-tight text-[#172033] dark:text-white">
                      {stats.totalRequests.toLocaleString()}
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                      Total Blood Donation Requests
                    </p>

                    <Droplet className="absolute -bottom-5 -right-4 size-28 text-rose-500/[0.05] transition-transform duration-300 group-hover:scale-110" />
                  </div>
                </div>
              </section>

              {/* Activity chart */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#172438] sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
                      Activity overview
                    </p>

                    <h2 className="mt-1 font-heading text-lg font-bold text-[#172033] dark:text-white">
                      Donation Requests
                    </h2>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Daily request activity over the last 30 days
                    </p>
                  </div>

                  <div className="flex items-center gap-2 self-start rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 dark:bg-rose-950/30 dark:text-rose-400">
                    <Activity className="size-4" />
                    Last 30 days
                  </div>
                </div>

                {stats.dailyLast30.length > 0 ? (
                  <>
                    <div
                      className="mt-8 flex h-48 items-end gap-1 border-b border-slate-100 pb-2 dark:border-slate-700 sm:gap-1.5"
                      role="img"
                      aria-label={`Daily request counts for the last 30 days. Busiest day had ${maxDay} requests.`}
                    >
                      {stats.dailyLast30.map((d) => (
                        <div
                          key={d.date}
                          className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                        >
                          <span className="pointer-events-none absolute -top-8 z-10 whitespace-nowrap rounded-lg bg-[#172033] px-2 py-1 text-[10px] font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                            {d.date}: {d.count} requests
                          </span>

                          <div
                            className="w-full max-w-5 rounded-t-md bg-gradient-to-t from-rose-600 to-rose-400 transition-all duration-300 group-hover:from-rose-700 group-hover:to-rose-500"
                            style={{
                              height: `${Math.max(
                                3,
                                (d.count / maxDay) * 100
                              )}%`,
                            }}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex justify-between text-[10px] font-medium text-slate-400">
                      <span>{stats.dailyLast30[0]?.date.slice(5)}</span>
                      <span>
                        {
                          stats.dailyLast30[
                            Math.floor(stats.dailyLast30.length / 2)
                          ]?.date.slice(5)
                        }
                      </span>
                      <span>
                        {
                          stats.dailyLast30[
                            stats.dailyLast30.length - 1
                          ]?.date.slice(5)
                        }
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                    No donation request activity available for this period.
                  </p>
                )}
              </section>

              {/* Request status */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#172438] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
                      Request monitoring
                    </p>

                    <h2 className="mt-1 font-heading text-lg font-bold text-[#172033] dark:text-white">
                      Request Status Breakdown
                    </h2>
                  </div>

                  <Link
                    href="/dashboard/all-blood-donation-request"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-rose-600 transition-colors hover:text-rose-700"
                  >
                    All requests
                    <ArrowUpRight className="size-4" />
                  </Link>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  {Object.entries(stats.byStatus).length > 0 ? (
                    Object.entries(stats.byStatus).map(([key, value]) => {
                      const normalized = key
                        .toLowerCase()
                        .replace(/[\s_-]/g, "");

                      const style =
                        statusStyles[normalized] ??
                        "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";

                      return (
                        <div
                          key={key}
                          className={`flex min-w-32 flex-1 items-center justify-between gap-4 rounded-xl border px-4 py-3 ${style}`}
                        >
                          <span className="text-sm font-semibold capitalize">
                            {key.replace(/[_-]/g, " ")}
                          </span>

                          <span className="font-heading text-xl font-extrabold tabular-nums">
                            {value}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      No request status data available.
                    </p>
                  )}
                </div>
              </section>

              {/* Quick management links */}
              <section className="grid gap-4 md:grid-cols-2">
                <Link
                  href="/dashboard/all-users"
                  className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md dark:border-slate-700 dark:bg-[#172438] dark:hover:border-blue-900"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                      <UserRound className="size-6" />
                    </div>

                    <div>
                      <h3 className="font-heading font-bold text-[#172033] dark:text-white">
                        User Management
                      </h3>

                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Manage platform users and accounts
                      </p>
                    </div>
                  </div>

                  <ArrowUpRight className="size-5 text-slate-400 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blue-600" />
                </Link>

                <Link
                  href="/dashboard/all-blood-donation-request"
                  className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md dark:border-slate-700 dark:bg-[#172438] dark:hover:border-rose-900"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
                      <Droplet className="size-6" />
                    </div>

                    <div>
                      <h3 className="font-heading font-bold text-[#172033] dark:text-white">
                        Donation Requests
                      </h3>

                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Review and manage donation requests
                      </p>
                    </div>
                  </div>

                  <ArrowUpRight className="size-5 text-slate-400 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-rose-600" />
                </Link>
              </section>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
