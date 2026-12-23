"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Clock3,
  Droplet,
  Eye,
  Heart,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";

import { api, errMsg } from "@/lib/api";
import type { DonationRequest, Paged } from "@/lib/types";
import {
  BloodBadge,
  EmptyState,
  ErrorBanner,
  Spinner,
} from "@/components/ui";
import { Button } from "@/components/ui/button";

export default function PublicRequestsPage() {
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [err, setErr] = useState("");
  const [loadedPage, setLoadedPage] = useState(0);

  useEffect(() => {
    let alive = true;

    api
      .publicGet<Paged<DonationRequest>>(
        `/api/donation-requests/public?page=${page}&limit=12`
      )
      .then((data) => {
        if (!alive) return;
        setItems(data.items);
        setPages(data.pagination.pages);
        setErr("");
        setLoadedPage(page);
      })
      .catch((error) => {
        if (!alive) return;
        setErr(errMsg(error, "Could not load requests."));
        setLoadedPage(page);
      });

    return () => {
      alive = false;
    };
  }, [page]);

  const loading = loadedPage !== page;

  return (
    <main className="min-h-screen overflow-hidden bg-[#fffafa] text-[#172033] dark:bg-[#0b1220] dark:text-white">
      <section className="relative isolate overflow-hidden border-b border-rose-100/70 bg-gradient-to-br from-[#fff7f8] via-[#ffedf1] to-[#ffe2e9] dark:border-white/5 dark:from-[#101827] dark:via-[#211523] dark:to-[#2a111c]">
        <div className="pointer-events-none absolute -left-40 top-10 -z-10 size-[450px] rounded-full border border-rose-300/20" />
        <div className="pointer-events-none absolute -left-24 top-24 -z-10 size-[320px] rounded-full border border-rose-300/20" />
        <div className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[550px] rounded-full bg-rose-300/20 blur-3xl dark:bg-rose-900/20" />

        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/70 px-4 py-2 text-xs font-bold tracking-wide text-[#d71938] shadow-sm backdrop-blur dark:border-rose-900/60 dark:bg-white/5 dark:text-rose-300">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-60" />
                <span className="relative size-2 rounded-full bg-[#e50920]" />
              </span>
              LIFE SAVING STARTS HERE
            </div>

            <h1 className="font-heading text-[clamp(2.8rem,6vw,5.2rem)] font-black leading-[1.04] tracking-[-0.055em] text-[#172033] dark:text-white">
              People Need
              <br />
              Your Blood
              <span className="relative mt-1 block text-[#e50920]">
                Today.
                <span className="absolute -bottom-2 left-0 h-[5px] w-28 rounded-full bg-[#e50920]/20" />
              </span>
            </h1>

            <p className="mt-8 max-w-lg text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-300">
              Real patients, real needs, real impact. Explore current blood
              donation requests and be the reason someone gets a new chance.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#172033] dark:text-slate-200">
                <span className="flex size-8 items-center justify-center rounded-full bg-white text-[#e50920] shadow-sm dark:bg-white/10">
                  <Heart className="size-4" />
                </span>
                Save Lives
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#172033] dark:text-slate-200">
                <span className="flex size-8 items-center justify-center rounded-full bg-white text-[#e50920] shadow-sm dark:bg-white/10">
                  <Users className="size-4" />
                </span>
                Support Patients
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#172033] dark:text-slate-200">
                <span className="flex size-8 items-center justify-center rounded-full bg-white text-[#e50920] shadow-sm dark:bg-white/10">
                  <ShieldCheck className="size-4" />
                </span>
                Safe &amp; Trusted
              </div>
            </div>

            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#requests">
                <Button className="h-12 rounded-xl bg-[#e50920] px-6 font-bold text-white shadow-lg shadow-red-200/60 transition-all hover:-translate-y-0.5 hover:bg-[#c9081b] hover:shadow-xl dark:shadow-none">
                  <Droplet className="mr-2 size-4" />
                  Explore Requests
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </a>
              <Link href="/register">
                <Button
                  variant="outline"
                  className="h-12 rounded-xl border-rose-200 bg-white/70 px-6 font-bold text-[#172033] transition-all hover:border-rose-400 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                >
                  <Users className="mr-2 size-4 text-[#e50920]" />
                  Become a Donor
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative mx-auto flex aspect-square w-full max-w-[510px] items-center justify-center">
            <div className="absolute inset-[8%] rounded-full bg-gradient-to-br from-rose-200/80 via-pink-100/60 to-white/20 shadow-[0_0_100px_rgba(225,29,72,0.12)] dark:from-rose-900/30 dark:via-rose-950/20 dark:to-transparent" />
            <div className="absolute inset-[14%] rounded-full border border-rose-300/30 dark:border-rose-300/10" />
            <div className="absolute inset-[23%] rounded-full border border-dashed border-rose-400/30 dark:border-rose-300/20" />

            <div className="absolute left-[4%] top-[19%] z-20 flex size-[66px] rotate-[-10deg] items-center justify-center rounded-2xl border border-white/80 bg-white/90 text-xl font-black text-[#e50920] shadow-xl shadow-rose-900/10 dark:border-white/10 dark:bg-[#202637]">
              A+
            </div>
            <div className="absolute bottom-[17%] right-[2%] z-20 flex size-[62px] rotate-[10deg] items-center justify-center rounded-2xl border border-white/80 bg-white/90 text-lg font-black text-[#e50920] shadow-xl shadow-rose-900/10 dark:border-white/10 dark:bg-[#202637]">
              O+
            </div>
            <div className="absolute right-[7%] top-[12%] z-20 flex size-11 items-center justify-center rounded-full bg-[#e50920] text-white shadow-lg shadow-red-300/40">
              <Heart className="size-5 fill-white" />
            </div>

            <div className="relative z-10 -mt-10 flex h-[265px] w-[190px] rotate-[7deg] flex-col items-center rounded-[34px] border-[5px] border-white/90 bg-gradient-to-br from-white via-[#fff5f5] to-[#e9dfe4] p-3 shadow-[0_35px_65px_rgba(130,20,45,0.22)] dark:border-slate-400/40 dark:from-slate-200 dark:via-slate-300 dark:to-slate-400">
              <div className="absolute -top-5 h-8 w-16 rounded-t-xl border-[5px] border-b-0 border-white/90 bg-white/70 dark:border-slate-400/40 dark:bg-slate-300" />
              <div className="relative mt-5 flex h-full w-full flex-col overflow-hidden rounded-[23px] border border-rose-200 bg-white dark:border-slate-400 dark:bg-slate-100">
                <div className="flex items-center justify-between px-4 pt-4">
                  <span className="text-[9px] font-black tracking-[0.2em] text-slate-400">
                    LIFE LINK
                  </span>
                  <Heart className="size-4 text-[#e50920]" />
                </div>
                <div className="relative mt-auto h-[70%] overflow-hidden bg-gradient-to-b from-[#ff425b] via-[#e50920] to-[#aa001b]">
                  <div className="absolute -top-8 left-[-15%] h-16 w-[130%] rounded-[50%] border-b-4 border-red-200/60 bg-[#ff7586]/70" />
                  <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-white/20 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex size-[68px] items-center justify-center rounded-2xl border border-white/50 bg-white/90 shadow-lg">
                      <Droplet className="size-9 fill-[#e50920] text-[#e50920]" />
                    </div>
                  </div>
                  <div className="absolute bottom-4 left-0 right-0 text-center text-[10px] font-black tracking-[0.3em] text-white/90">
                    DONATE BLOOD
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-8 left-8 h-10 w-5 rounded-b-lg border-4 border-white/90 bg-gradient-to-b from-white to-rose-200 dark:border-slate-400/40" />
              <div className="absolute -bottom-8 right-8 h-10 w-5 rounded-b-lg border-4 border-white/90 bg-gradient-to-b from-white to-rose-200 dark:border-slate-400/40" />
            </div>

            <svg
              viewBox="0 0 500 380"
              fill="none"
              className="pointer-events-none absolute inset-0 z-0 size-full overflow-visible"
              aria-hidden="true"
            >
              <path
                d="M245 270 C250 335 330 340 370 300 C415 255 390 180 440 160"
                stroke="#e50920"
                strokeWidth="5"
                strokeLinecap="round"
                opacity=".7"
              />
              <path
                d="M245 270 C250 335 330 340 370 300"
                stroke="#fff"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity=".6"
              />
            </svg>

            <div className="absolute bottom-[8%] left-[-1%] z-20 flex items-center gap-3 rounded-2xl border border-white/80 bg-white/90 p-3.5 shadow-xl shadow-rose-900/10 backdrop-blur dark:border-white/10 dark:bg-[#202637]">
              <div className="flex size-10 items-center justify-center rounded-xl bg-rose-100 text-[#e50920] dark:bg-rose-900/40">
                <Activity className="size-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#172033] dark:text-white">
                  Your donation matters
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                  Be someone&apos;s hope
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute -bottom-px left-0 right-0 h-10 overflow-hidden">
          <svg
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="h-full w-full"
            aria-hidden="true"
          >
            <path
              d="M0 30 C220 85 350 0 570 35 C790 70 920 75 1110 30 C1250 0 1350 15 1440 35 L1440 80 L0 80Z"
              fill="#fffafa"
              className="dark:fill-[#0b1220]"
            />
          </svg>
        </div>
      </section>

      <section
        id="requests"
        className="relative mx-auto max-w-7xl scroll-mt-20 px-4 pb-20 pt-14 sm:px-6 lg:px-8"
      >
        <div className="pointer-events-none absolute right-0 top-24 -z-10 hidden text-rose-100/70 dark:text-rose-950/20 lg:block">
          <Activity className="size-52 stroke-[0.6]" />
        </div>

        <div className="mb-9 text-center">
          <div className="mb-3 inline-flex items-center gap-3 text-sm font-black uppercase tracking-[0.15em] text-[#e50920]">
            <span className="h-px w-7 bg-[#e50920]" />
            Donation Requests
            <span className="h-px w-7 bg-[#e50920]" />
          </div>
          <h2 className="font-heading text-3xl font-black tracking-tight text-[#172033] sm:text-4xl dark:text-white">
            Current Blood Donation{" "}
            <span className="text-[#e50920]">Requests</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base dark:text-slate-400">
            Find people who need blood and become the reason their story
            continues. Every genuine donor can make a difference.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-72 items-center justify-center rounded-3xl border border-rose-100 bg-white dark:border-white/10 dark:bg-[#111a2a]">
            <Spinner label="Loading donation requests..." />
          </div>
        ) : err ? (
          <ErrorBanner message={err} />
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-rose-200 bg-white px-5 py-14 dark:border-white/10 dark:bg-[#111a2a]">
            <EmptyState
              title="No pending requests"
              body="No patient is waiting at the moment. Thank you for checking."
            />
          </div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((request) => (
                <article
                  key={request.id}
                  className="group relative flex min-h-[265px] flex-col overflow-hidden rounded-[22px] border border-slate-200/80 bg-white p-5 shadow-[0_5px_25px_rgba(23,32,51,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-rose-200 hover:shadow-[0_18px_40px_rgba(225,29,72,0.10)] dark:border-white/[0.08] dark:bg-[#111a2a] dark:hover:border-rose-900/60"
                >
                  <div className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#e50920] to-rose-300 transition-transform duration-300 group-hover:scale-x-100" />

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#d71938] dark:bg-rose-950/40 dark:text-rose-300">
                      <span className="size-1.5 rounded-full bg-[#e50920]" />
                      Donation Request
                    </div>
                    <div className="shrink-0">
                      <BloodBadge group={request.bloodGroup} />
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50 to-rose-100 text-[#e50920] dark:border-rose-900/30 dark:from-rose-950/50 dark:to-rose-900/20">
                      <Heart className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                        Recipient
                      </p>
                      <h3 className="truncate font-heading text-lg font-extrabold text-[#172033] dark:text-white">
                        {request.recipientName}
                      </h3>
                    </div>
                  </div>

                  <div className="mt-5 flex items-start gap-2.5">
                    <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[#e50920] dark:bg-rose-950/40 dark:text-rose-300">
                      <MapPin className="size-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Required location
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {request.recipientUpazila},{" "}
                        {request.recipientDistrict}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 dark:border-white/[0.07]">
                    <div className="flex min-w-0 items-center gap-2">
                      <CalendarDays className="size-4 shrink-0 text-[#e50920]" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-slate-400">
                          Donation date
                        </p>
                        <p className="truncate text-xs font-bold text-slate-700 dark:text-slate-200">
                          {request.donationDate}
                        </p>
                      </div>
                    </div>
                    <div className="flex min-w-0 items-center gap-2">
                      <Clock3 className="size-4 shrink-0 text-[#e50920]" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-slate-400">
                          Donation time
                        </p>
                        <p className="truncate text-xs font-bold text-slate-700 dark:text-slate-200">
                          {request.donationTime}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/donation-requests/${request.id}`}
                    className="mt-auto pt-4"
                  >
                    <Button
                      variant="outline"
                      className="h-10 w-full rounded-xl border-rose-200 bg-rose-50/50 font-bold text-[#d71938] transition-all hover:border-[#e50920] hover:bg-[#e50920] hover:text-white dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300 dark:hover:bg-[#e50920] dark:hover:text-white"
                    >
                      <Eye className="mr-2 size-4" />
                      View Details
                      <ArrowRight className="ml-auto size-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                </article>
              ))}
            </div>

            {pages > 1 && (
              <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Showing page{" "}
                  <span className="font-bold text-[#e50920]">{page}</span> of{" "}
                  {pages}
                </p>
                <nav
                  aria-label="Pagination"
                  className="flex items-center gap-2"
                >
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-10 rounded-xl border-slate-200 bg-white dark:border-white/10 dark:bg-[#111a2a]"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    aria-label="Previous page"
                  >
                    <ArrowRight className="size-4 rotate-180" />
                  </Button>
                  <span className="flex h-10 min-w-12 items-center justify-center rounded-xl bg-[#e50920] px-4 text-sm font-bold text-white shadow-lg shadow-red-200/40 dark:shadow-none">
                    {page}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-10 rounded-xl border-slate-200 bg-white dark:border-white/10 dark:bg-[#111a2a]"
                    disabled={page >= pages}
                    onClick={() => setPage((current) => current + 1)}
                    aria-label="Next page"
                  >
                    <ArrowRight className="size-4" />
                  </Button>
                </nav>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
