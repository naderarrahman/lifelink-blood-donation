"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  Droplet,
  Filter,
  HeartHandshake,
  RefreshCw,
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

export function MyRequestsClient() {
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

  const isVolunteer = profile?.role === "volunteer";

  useEffect(() => {
    if (profileSettled && profile && isVolunteer) {
      router.replace("/dashboard");
    }
  }, [profile, profileSettled, isVolunteer, router]);

  const fetchKey = `${profile?.id ?? ""}|${page}|${status}|${reloadNonce}`;
  const loading = loadedKey !== fetchKey;

  useEffect(() => {
    if (!profile || profile.role === "volunteer" || !profileSettled) {
      return;
    }

    const seq = ++seqRef.current;
    const key = fetchKey;
    let alive = true;

    const q = new URLSearchParams({
      page: String(page),
      limit: "10",
    });

    if (status) q.set("status", status);

    api
      .get<Paged<DonationRequest>>(
        `/api/dashboard/my-requests?${q}`
      )
      .then((d) => {
        if (!alive || seq !== seqRef.current) return;

        setItems(d.items);
        setPages(d.pagination.pages);
        setErr("");
        setLoadedKey(key);

        const lastValid = Math.max(1, d.pagination.pages);

        if (page > lastValid) {
          setPage(lastValid);
        }
      })
      .catch((e) => {
        if (!alive || seq !== seqRef.current) return;

        setErr(errMsg(e, "Could not load requests."));
        setLoadedKey(key);
      });

    return () => {
      alive = false;
    };
  }, [
    profile?.id,
    profile?.role,
    profileSettled,
    page,
    status,
    reloadNonce,
    fetchKey,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  const reload = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  if (!ready || !profile || !profileSettled) {
    return <DashboardLoadingFrame />;
  }

  if (isVolunteer) {
    return <DashboardLoadingFrame />;
  }

  if (loading && loadedKey === null) {
    return <DashboardLoadingFrame />;
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-8">
      {/* Description and refresh */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-sm leading-6 text-slate-500">
          Keep track of your blood donation requests and manage
          their status from one place.
        </p>

        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw
            className={`size-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {/* Intro banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#172033] px-5 py-6 shadow-sm sm:px-7 sm:py-7">
        <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-2 -top-12 size-44 rounded-full border border-white/10" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <HeartHandshake className="size-5" />
            </div>

            <h2 className="text-lg font-bold text-white sm:text-xl">
              Every request matters.
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-300">
              Your donation requests help connect people with the
              blood they urgently need. Keep your information updated.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-rose-500/15 text-rose-400">
              <Droplet className="size-5" />
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Your requests
              </p>
              <p className="text-sm font-bold text-white">
                Donation activity
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Filter className="size-5" />
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#172033]">
                Filter Requests
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Find requests by their current status.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:min-w-56">
            <label
              htmlFor="mr-status"
              className="text-xs font-semibold text-slate-500"
            >
              Request Status
            </label>

            <select
              id="mr-status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-rose-300 focus:bg-white focus:ring-2 focus:ring-rose-100"
            >
              {STATUS_FILTERS.map((s) => (
                <option key={s || "all"} value={s}>
                  {s
                    ? s[0].toUpperCase() + s.slice(1)
                    : "All statuses"}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Requests table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h3 className="font-bold text-[#172033]">
              Your Requests
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              View and manage your submitted donation requests.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500">
            <ClipboardList className="size-3.5" />
            Request list
          </div>
        </div>

        <div className="p-3 sm:p-5">
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Spinner label="Loading requests…" />
            </div>
          ) : err ? (
            <ErrorBanner message={err} />
          ) : (
            <RequestTable
              items={items}
              profile={profile}
              mode="mine"
              onChanged={reload}
            />
          )}
        </div>

        {!loading && !err ? (
          <div className="border-t border-slate-100 px-4 py-4 sm:px-6">
            <Pagination
              page={page}
              pages={pages}
              onPage={setPage}
            />
          </div>
        ) : null}
      </section>
    </div>
  );
}
