
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock3,
  MapPin,
  ClipboardList,
  RefreshCw,
  ArrowRight,
} from "lucide-react";

import { api } from "@/lib/api";
import type { DonationRequest, Paged } from "@/lib/types";
import { BloodBadge } from "@/components/ui";

function RequestSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-center justify-between">
        <div className="h-8 w-16 rounded-full bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-700" />
      </div>
      <div className="mb-3 h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
      <div className="mb-6 h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
      <div className="space-y-3">
        <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
      </div>
    </div>
  );
}

export default function FeaturedRequests() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadRequests() {
      try {
        const response = await api.publicGet<Paged<DonationRequest>>(
          "/api/donation-requests/public?page=1&limit=3"
        );

        if (cancelled) return;

        setRequests(response.items ?? []);
        setError(false);
      } catch {
        if (cancelled) return;

        setRequests([]);
        setError(true);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadRequests();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const handleRetry = () => {
    setLoading(true);
    setError(false);
    setRetryCount((count) => count + 1);
  };

  if (loading) {
    return (
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <RequestSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-12 text-center dark:border-red-900/40 dark:bg-red-950/20">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400">
          <RefreshCw size={24} />
        </div>

        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Unable to load requests
        </h3>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Something went wrong while loading donation requests. Please try again.
        </p>

        <button
          type="button"
          onClick={handleRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#E50920] px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-[#E50920] dark:bg-red-950/30">
          <ClipboardList size={26} />
        </div>

        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          No donation requests available
        </h3>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          There are no active donation requests right now. Please check again later.
        </p>

        <Link
          href="/donation-requests"
          className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#E50920] transition hover:gap-3"
        >
          Explore all requests
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {requests.map((request) => (
        <article
          key={request.id}
          className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:hover:border-red-900"
        >
          <div className="mb-5 flex items-center justify-between">
            <BloodBadge group={request.bloodGroup} />

            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Active Request
            </span>
          </div>

          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {request.recipientName}
          </h3>

          <div className="mt-3 flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
            <MapPin size={16} className="mt-0.5 shrink-0 text-[#E50920]" />
            <span>
              {request.recipientUpazila}, {request.recipientDistrict}
            </span>
          </div>

          <div className="my-5 grid grid-cols-2 gap-3 border-y border-slate-100 py-4 dark:border-slate-800">
            <div>
              <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <CalendarDays size={14} />
                Donation Date
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {request.donationDate}
              </p>
            </div>

            <div>
              <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Clock3 size={14} />
                Donation Time
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {request.donationTime}
              </p>
            </div>
          </div>

          <Link
            href={`/donation-requests/${request.id}`}
            className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFF0F2] px-4 py-3 text-sm font-bold text-[#E50920] transition hover:bg-[#E50920] hover:text-white dark:bg-red-950/30 dark:hover:bg-[#E50920]"
          >
            View Request
            <ArrowRight size={16} className="transition group-hover:translate-x-1" />
          </Link>
        </article>
      ))}
    </div>
  );
}
