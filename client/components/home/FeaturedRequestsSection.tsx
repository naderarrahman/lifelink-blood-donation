import Link from "next/link";
import { ArrowRight, HeartPulse } from "lucide-react";
import FeaturedRequests from "../FeaturedRequests";

export function FeaturedRequestsSection() {
  return (
    <section
      id="featured-requests"
      className="relative overflow-hidden bg-[#f8fafc] px-4 py-20 dark:bg-[#0d1422] sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="pointer-events-none absolute -right-32 top-20 size-80 rounded-full bg-rose-100/70 blur-3xl dark:bg-rose-500/5" />

      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#fff0f2] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.15em] text-[#e50920] dark:bg-red-950/30">
              <HeartPulse className="size-4" />
              Make a difference
            </span>

            <h2 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#172033] dark:text-white sm:text-4xl">
              Blood requests that{" "}
              <span className="text-[#e50920]">need attention.</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
              Explore the latest public donation requests and find an
              opportunity to help someone in need.
            </p>
          </div>

          <Link
            href="/donation-requests"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-[#172033] transition hover:border-[#e50920] hover:text-[#e50920] dark:border-white/10 dark:bg-[#172033] dark:text-white"
          >
            View all requests
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-10">
          <FeaturedRequests />
        </div>
      </div>
    </section>
  );
}