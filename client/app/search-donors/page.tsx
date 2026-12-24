"use client";

import { useState } from "react";
import {
  ArrowRight,
  Droplet,
  HeartHandshake,
  MapPin,
  Printer,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";

import { api, errMsg } from "@/lib/api";
import { BLOOD_GROUPS, type DonorHit } from "@/lib/types";
import { LocationSelects } from "@/components/LocationSelects";
import {
  BloodBadge,
  EmptyState,
  ErrorBanner,
  Field,
  Spinner,
  inputCls,
} from "@/components/ui";
import { Button } from "@/components/ui/button";

export default function SearchDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [results, setResults] = useState<DonorHit[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const hasFilters = Boolean(bloodGroup || district || upazila);

  const clearFilters = () => {
    setBloodGroup("");
    setDistrict("");
    setUpazila("");
    setResults(null);
    setErr("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    setErr("");
    setBusy(true);

    try {
      const q = new URLSearchParams();

      if (bloodGroup) q.set("bloodGroup", bloodGroup);
      if (district) q.set("district", district);
      if (upazila) q.set("upazila", upazila);

      const data = await api.publicGet<DonorHit[]>(
        `/api/donors/search?${q}`,
      );

      setResults(data);
    } catch (error) {
      setErr(errMsg(error, "Search failed. Please try again."));
      setResults(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#fafbfc] pb-16 dark:bg-[#101827]">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        {/* Hero section */}
        <section className="relative overflow-hidden rounded-[28px] border border-rose-100 bg-gradient-to-br from-white via-rose-50 to-[#fff0f2] px-6 py-9 shadow-sm dark:border-rose-950/50 dark:from-[#172033] dark:via-[#1c263b] dark:to-[#2a1d2b] sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-rose-200/30 blur-3xl dark:bg-rose-500/10" />
          <div className="pointer-events-none absolute -bottom-24 right-52 size-52 rounded-full bg-red-200/30 blur-3xl dark:bg-red-500/10" />

          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#e50920] shadow-sm dark:border-rose-900 dark:bg-white/5 dark:text-rose-300">
                <HeartHandshake className="size-4" />
                Find a blood donor
              </div>

              <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-tight text-[#172033] dark:text-white sm:text-4xl lg:text-5xl">
                Find the right donor.
                <span className="block text-[#e50920]">
                  Make every moment count.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
                Search for active blood donors by blood group and location.
                A simple search could help someone get the support they need.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                    <Users className="size-3.5" />
                  </span>
                  Active donor search
                </div>

                <div className="flex items-center gap-2">
                  <span className="flex size-7 items-center justify-center rounded-full bg-rose-100 text-[#e50920] dark:bg-rose-500/10 dark:text-rose-300">
                    <MapPin className="size-3.5" />
                  </span>
                  Location-based filters
                </div>
              </div>
            </div>

            <div className="relative hidden shrink-0 md:block">
              <div className="flex size-48 items-center justify-center rounded-full border border-rose-200/70 bg-white/70 shadow-inner dark:border-rose-900/60 dark:bg-white/5 lg:size-56">
                <div className="flex size-36 items-center justify-center rounded-full bg-gradient-to-br from-[#e50920] to-[#a90016] shadow-xl shadow-red-300/30 lg:size-44">
                  <Droplet
                    className="size-20 fill-white text-white lg:size-24"
                    strokeWidth={1.2}
                  />
                </div>
              </div>

              <div className="absolute -bottom-2 -left-8 flex items-center gap-2 rounded-xl border border-rose-100 bg-white px-3 py-2.5 shadow-lg dark:border-slate-700 dark:bg-[#202b40]">
                <HeartHandshake className="size-4 text-[#e50920]" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Every donor matters
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Search section */}
        <section className="relative z-10 -mt-1 pt-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#172033]">
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 dark:border-slate-700 sm:px-7">
              <div className="flex size-11 items-center justify-center rounded-xl bg-rose-50 text-[#e50920] dark:bg-rose-500/10 dark:text-rose-300">
                <SlidersHorizontal className="size-5" />
              </div>

              <div>
                <h2 className="font-heading text-lg font-extrabold text-[#172033] dark:text-white">
                  Search donor directory
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Choose your preferred blood group and location.
                </p>
              </div>
            </div>

            <form onSubmit={submit} className="space-y-6 p-5 sm:p-7">
              {err ? <ErrorBanner message={err} /> : null}

              <div className="space-y-3">
                <Field label="Blood group" htmlFor="sd-blood">
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                    {BLOOD_GROUPS.map((group) => {
                      const selected = bloodGroup === group;

                      return (
                        <button
                          key={group}
                          type="button"
                          onClick={() =>
                            setBloodGroup(selected ? "" : group)
                          }
                          aria-pressed={selected}
                          className={`flex min-h-12 items-center justify-center rounded-xl border text-sm font-extrabold transition-all duration-200 ${
                            selected
                              ? "border-[#e50920] bg-[#e50920] text-white shadow-md shadow-red-200/40 dark:shadow-none"
                              : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-[#e50920] dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:border-rose-800 dark:hover:bg-rose-500/10"
                          }`}
                        >
                          {group}
                        </button>
                      );
                    })}
                  </div>
                </Field>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {bloodGroup
                    ? `${bloodGroup} selected. Click again to clear.`
                    : "Select a blood group or leave it empty to search all groups."}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-5 dark:border-slate-700">
                <div className="mb-4 flex items-center gap-2">
                  <MapPin className="size-4 text-[#e50920]" />
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    Preferred location
                  </h3>
                  <span className="text-xs text-slate-400">
                    (Optional)
                  </span>
                </div>

                <LocationSelects
                  district={district}
                  upazila={upazila}
                  idPrefix="sd"
                  onDistrict={setDistrict}
                  onUpazila={setUpazila}
                  required={false}
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearFilters}
                  disabled={busy || !hasFilters}
                  className="h-11 rounded-xl"
                >
                  <X className="mr-2 size-4" />
                  Clear filters
                </Button>

                <Button
                  type="submit"
                  disabled={busy}
                  className="h-11 rounded-xl bg-[#e50920] px-7 font-bold text-white shadow-md shadow-red-200/40 hover:bg-[#c9081b] dark:shadow-none"
                >
                  <Search className="mr-2 size-4" />
                  {busy ? "Searching…" : "Find donors"}
                  {!busy ? <ArrowRight className="ml-2 size-4" /> : null}
                </Button>
              </div>
            </form>
          </div>
        </section>

        {/* Results section */}
        <section className="mt-10">
          {busy ? (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#172033]">
              <Spinner label="Searching donors…" />
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Finding matching donors for your search
              </p>
            </div>
          ) : results === null ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center dark:border-slate-700 dark:bg-[#172033]">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-[#e50920] dark:bg-rose-500/10 dark:text-rose-300">
                <Search className="size-7" />
              </div>

              <h2 className="mt-5 font-heading text-lg font-extrabold text-slate-800 dark:text-white">
                Ready to find a donor?
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                Select a blood group or location above and search to discover
                matching active donors.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 dark:border-slate-700 dark:bg-[#172033]">
              <EmptyState
                title="No donors found"
                body="Try another blood group or broaden your location filters to find matching donors."
              />

              <div className="mt-5 flex justify-center">
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="rounded-xl"
                >
                  <X className="mr-2 size-4" />
                  Clear search filters
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                      <Users className="size-4" />
                    </span>

                    <h2 className="font-heading text-xl font-extrabold text-[#172033] dark:text-white">
                      Matching donors
                    </h2>
                  </div>

                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    Found{" "}
                    <strong className="font-bold text-[#e50920]">
                      {results.length}
                    </strong>{" "}
                    matching donor{results.length === 1 ? "" : "s"} for your
                    search.
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                  className="w-fit rounded-xl print:hidden"
                >
                  <Printer className="mr-2 size-4" />
                  Print / Save PDF
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((donor) => (
                  <article
                    key={donor.id}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-rose-200 hover:shadow-lg hover:shadow-rose-100/40 dark:border-slate-700 dark:bg-[#172033] dark:hover:border-rose-900 dark:hover:shadow-none"
                  >
                    <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-rose-50/70 transition-transform duration-300 group-hover:scale-125 dark:bg-rose-500/5" />

                    <div className="relative flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {donor.avatar ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={donor.avatar}
                            alt=""
                            className="size-14 rounded-2xl border border-slate-100 object-cover dark:border-slate-700"
                          />
                        ) : (
                          <span
                            className="flex size-14 items-center justify-center rounded-2xl bg-rose-50 font-heading text-xl font-extrabold text-[#e50920] dark:bg-rose-500/10 dark:text-rose-300"
                            aria-hidden
                          >
                            {donor.name?.[0]?.toUpperCase() ?? "?"}
                          </span>
                        )}

                        <div className="min-w-0">
                          <h3 className="truncate font-heading text-base font-extrabold text-slate-800 dark:text-white">
                            {donor.name}
                          </h3>

                          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                            Blood donor
                          </p>
                        </div>
                      </div>

                      <div className="relative z-10">
                        <BloodBadge group={donor.bloodGroup} />
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-3 dark:bg-slate-800/70">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#e50920] shadow-sm dark:bg-slate-700 dark:text-rose-300">
                        <MapPin className="size-4" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Location
                        </p>
                        <p className="mt-0.5 truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
                          {donor.upazila}, {donor.district}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-medium text-emerald-600 dark:border-slate-700 dark:text-emerald-400">
                      <span className="size-2 rounded-full bg-emerald-500" />
                      Listed in donor search
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
