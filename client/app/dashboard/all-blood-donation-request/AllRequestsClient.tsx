"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  Filter,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";

import { api, errMsg } from "@/lib/api";
import { useDashboardProfile } from "@/components/hooks";
import {
  Pagination,
  RequestTable,
  STATUS_FILTERS,
} from "@/components/RequestTable";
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

  const canViewAll =
    profile?.role === "admin" || profile?.role === "volunteer";

  useEffect(() => {
    if (profileSettled && profile && !canViewAll) {
      router.replace("/dashboard");
    }
  }, [profile, profileSettled, canViewAll, router]);

  const fetchKey = `${profile?.id ?? ""}|${profile?.role ?? ""}|${profileSettled ? "settled" : "pending"}|${page}|${status}|${reloadNonce}`;

  const loading = loadedKey !== fetchKey;

  useEffect(() => {
    if (!profile || !profileSettled || !canViewAll) return;

    const seq = ++seqRef.current;
    const key = fetchKey;
    let alive = true;

    const query = new URLSearchParams({
      page: String(page),
      limit: "10",
    });

    if (status) {
      query.set("status", status);
    }

    api
      .get<Paged<DonationRequest>>(
        `/api/dashboard/all-requests?${query}`
      )
      .then((data) => {
        if (!alive || seq !== seqRef.current) return;

        setItems(data.items);
        setPages(data.pagination.pages);
        setErr("");
        setLoadedKey(key);

        const lastValid = Math.max(1, data.pagination.pages);

        if (page > lastValid) {
          setPage(lastValid);
        }
      })
      .catch((error) => {
        if (!alive || seq !== seqRef.current) return;

        setErr(errMsg(error, "Could not load requests."));
        setLoadedKey(key);
      });

    return () => {
      alive = false;
    };
  }, [
    profile?.id,
    profile?.role,
    profileSettled,
    canViewAll,
    page,
    status,
    reloadNonce,
    fetchKey,
  ]);

  const reload = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  if (!ready || !profile || !profileSettled || !canViewAll) {
    return <DashboardLoadingFrame />;
  }

  if (loading && loadedKey === null) {
    return <DashboardLoadingFrame />;
  }

  const isAdmin = profile.role === "admin";

  return (
    <div className="min-w-0 space-y-6 pb-8">
      {/* Page introduction */}
      <section className="relative isolate overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-white via-rose-50 to-[#fff0f2] p-6 dark:border-rose-900/40 dark:from-[#172438] dark:via-[#1b263b] dark:to-[#2a1b2b] sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-3 py-1.5 text-xs font-bold text-rose-600 dark:border-rose-900 dark:bg-slate-900/50 dark:text-rose-400">
              {isAdmin ? (
                <ShieldCheck className="size-3.5" />
              ) : (
                <HeartHandshake className="size-3.5" />
              )}
              {isAdmin ? "Admin Management" : "Volunteer Workspace"}
            </span>

            <h1 className="mt-4 font-heading text-2xl font-extrabold tracking-tight text-[#172033] dark:text-white sm:text-3xl">
              Donation Requests
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600 dark:text-slate-300">
              {isAdmin
                ? "Monitor and manage donation requests across the LifeLink platform from one place."
                : "Review donation requests and help keep their status up to date."}
            </p>
          </div>

          <div className="flex w-fit items-center gap-3 rounded-2xl border border-rose-100 bg-white/80 px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/40">
            <div className="flex size-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
              {isAdmin ? (
                <ShieldCheck className="size-5" />
              ) : (
                <HeartHandshake className="size-5" />
              )}
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Access level
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#172033] dark:text-white">
                {isAdmin ? "Administrator" : "Volunteer"}
              </p>
            </div>
          </div>
        </div>

        <ClipboardList className="pointer-events-none absolute -bottom-12 -right-8 -z-0 size-56 rotate-12 text-rose-500/[0.06] sm:size-64" />
      </section>

      {/* Requests table */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#172438]">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
              <ClipboardList className="size-5" />
            </div>

            <div className="min-w-0">
              <h2 className="font-heading text-lg font-bold text-[#172033] dark:text-white">
                All Blood Donation Requests
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Browse and manage platform donation requests
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="ar-status"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400"
            >
              <Filter className="size-3.5" />
              Filter status
            </label>

            <select
              id="ar-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="h-10 min-w-36 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-[#172033] outline-none transition focus:border-rose-300 focus:ring-2 focus:ring-rose-100 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            >
              {STATUS_FILTERS.map((value) => (
                <option key={value || "all"} value={value}>
                  {value
                    ? value[0].toUpperCase() + value.slice(1)
                    : "All statuses"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Spinner label="Loading requests…" />
          </div>
        ) : err ? (
          <div className="p-5">
            <ErrorBanner message={err} />
          </div>
        ) : (
          <div className="min-w-0">
            <RequestTable
              items={items}
              profile={profile}
              mode="all"
              onChanged={reload}
            />
          </div>
        )}

        {!loading && !err && (
          <div className="border-t border-slate-100 px-4 py-4 dark:border-slate-700 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing page{" "}
                <span className="font-semibold text-[#172033] dark:text-white">
                  {page}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[#172033] dark:text-white">
                  {pages}
                </span>
              </p>

              <div className="min-w-0 overflow-x-auto">
                <Pagination
                  page={page}
                  pages={pages}
                  onPage={setPage}
                />
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
