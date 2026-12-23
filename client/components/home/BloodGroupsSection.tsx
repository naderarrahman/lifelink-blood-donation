
"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Droplet,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BLOOD_GROUPS } from "@/lib/types";

const compatibility: Record<string, string[]> = {
  "A+": ["A+", "AB+"],
  "A-": ["A+", "A-", "AB+", "AB-"],
  "B+": ["B+", "AB+"],
  "B-": ["B+", "B-", "AB+", "AB-"],
  "AB+": ["AB+"],
  "AB-": ["AB+", "AB-"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
};

const receivedFrom: Record<string, string[]> = {
  "A+": ["A+", "A-", "O+", "O-"],
  "A-": ["A-", "O-"],
  "B+": ["B+", "B-", "O+", "O-"],
  "B-": ["B-", "O-"],
  "AB+": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
  "AB-": ["A-", "B-", "AB-", "O-"],
  "O+": ["O+", "O-"],
  "O-": ["O-"],
};

const descriptions: Record<string, string> = {
  "A+": "Your donation can help people with A+ and AB+ blood groups.",
  "A-": "Your donation can help people with A and AB blood groups.",
  "B+": "Your donation can help people with B+ and AB+ blood groups.",
  "B-": "Your donation can help people with B and AB blood groups.",
  "AB+": "Your donation can help people with AB+ blood group.",
  "AB-": "Your donation can help people with AB blood groups.",
  "O+": "Your donation can help people across all positive blood groups.",
  "O-": "Your red blood cells can help patients of every blood group.",
};

export function BloodGroupsSection() {
  const [selectedGroup, setSelectedGroup] = useState("O-");

  const canDonateTo = compatibility[selectedGroup] ?? [];
  const canReceiveFrom = receivedFrom[selectedGroup] ?? [];

  return (
    <section className="relative overflow-hidden bg-[#fffafa] px-4 py-20 dark:bg-[#111b2d] sm:px-6 lg:px-8 lg:py-24">
      <div className="pointer-events-none absolute -right-40 top-0 size-[450px] rounded-full bg-rose-100/60 blur-[100px] dark:bg-red-500/5" />
      <div className="pointer-events-none absolute -left-40 bottom-0 size-96 rounded-full bg-[#fff0f2] blur-[100px] dark:bg-pink-500/5" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#ffecef] px-3.5 py-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#e50920] dark:bg-red-500/10">
              <Droplet className="size-4 fill-current" />
              Blood group explorer
            </span>

            <h2 className="mt-5 font-heading text-3xl font-black tracking-[-0.035em] text-[#172033] dark:text-white sm:text-4xl lg:text-5xl">
              Your blood can be
              <span className="mt-1 block text-[#e50920]">
                someone&apos;s hope.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-400 sm:text-base">
              Every blood group has a role to play. Select your blood group
              and discover how your donation can help others.
            </p>
          </div>

          <Link
            href="/search-donors"
            className="group inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-xl border border-[#e50920]/20 bg-white px-5 text-sm font-bold text-[#e50920] shadow-sm transition hover:border-[#e50920] hover:bg-[#fff0f2] md:self-auto dark:border-white/10 dark:bg-white/5 dark:text-red-300"
          >
            Find a blood donor
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Explorer layout */}
        <div className="relative mt-12 grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          {/* Blood group selector */}
          <div className="relative">
            <div className="flex items-center justify-between border-b border-rose-100 pb-4 dark:border-white/10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#e50920]">
                  Step 01
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-[#172033] dark:text-white">
                  Select your blood group
                </h3>
              </div>
              <span className="text-xs font-semibold text-slate-400">
                08 groups
              </span>
            </div>

            <div className="mt-7 grid max-w-[390px] grid-cols-4 gap-x-4 gap-y-6">
              {BLOOD_GROUPS.map((group) => {
                const active = selectedGroup === group;

                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setSelectedGroup(group)}
                    aria-pressed={active}
                    className={`relative mx-auto flex size-[68px] items-center justify-center rounded-full border-2 text-lg font-black transition-all duration-300 sm:size-[76px] ${
                      active
                        ? "scale-105 border-[#e50920] bg-[#e50920] text-white shadow-[0_12px_28px_rgba(229,9,32,0.24)]"
                        : "border-[#f1dce0] bg-white text-[#172033] hover:border-[#e50920] hover:bg-[#fff5f6] hover:text-[#e50920] dark:border-white/10 dark:bg-[#1b293d] dark:text-white dark:hover:border-red-400"
                    }`}
                  >
                    {group}
                    {active && (
                      <span className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-[#172033] text-white">
                        <Droplet className="size-3 fill-current" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-9 flex items-start gap-3 border-t border-rose-100 pt-6 dark:border-white/10">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#ffecef] text-[#e50920] dark:bg-red-500/10">
                <Sparkles className="size-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#172033] dark:text-white">
                  Did you know?
                </p>
                <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
                  O-negative is known as the universal red blood cell
                  donor group.
                </p>
              </div>
            </div>
          </div>

          {/* Compatibility panel */}
          <div className="relative overflow-hidden rounded-[2rem] border border-[#f4dfe3] bg-white shadow-[0_20px_60px_rgba(23,32,51,0.055)] dark:border-white/10 dark:bg-[#19263a]">
            <div className="absolute right-0 top-0 size-64 rounded-full bg-[#fff0f2] blur-3xl dark:bg-red-500/10" />

            <div className="relative p-6 sm:p-9">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-slate-400">
                    Step 02 · Compatibility
                  </p>
                  <h3 className="mt-2 text-xl font-black text-[#172033] dark:text-white sm:text-2xl">
                    Know your compatibility
                  </h3>
                </div>

                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#ffecef] text-[#e50920] dark:bg-red-500/10">
                  <Heart className="size-6" />
                </div>
              </div>

              {/* Selected group */}
              <div className="relative mt-9 flex flex-col items-center">
                <div className="relative flex size-32 items-center justify-center rounded-full border-[9px] border-[#ffe3e8] bg-gradient-to-br from-[#fa3650] via-[#e50920] to-[#b8001b] text-4xl font-black text-white shadow-[0_15px_35px_rgba(229,9,32,0.2)] dark:border-red-500/20">
                  {selectedGroup}
                  <span className="absolute -bottom-2 flex size-8 items-center justify-center rounded-full border-4 border-white bg-[#172033] text-white dark:border-[#19263a]">
                    <Droplet className="size-3.5 fill-current" />
                  </span>
                </div>

                <p className="mt-5 max-w-sm text-center text-sm leading-6 text-slate-500 dark:text-slate-400">
                  {descriptions[selectedGroup]}
                </p>
              </div>

              {/* Compatibility columns */}
              <div className="relative mt-9 grid grid-cols-2 gap-5 border-t border-rose-100 pt-7 dark:border-white/10">
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <span className="size-2 rounded-full bg-[#e50920]" />
                    <h4 className="text-xs font-extrabold text-[#172033] dark:text-white">
                      Can donate to
                    </h4>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {canDonateTo.map((group) => (
                      <span
                        key={group}
                        className="flex size-10 items-center justify-center rounded-full border border-[#f8dce1] bg-[#fff5f6] text-xs font-black text-[#e50920] dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
                      >
                        {group}
                      </span>
                    ))}
                  </div>

                  <p className="mt-3 text-[11px] font-medium text-slate-400">
                    {canDonateTo.length} compatible groups
                  </p>
                </div>

                <div className="border-l border-rose-100 pl-5 dark:border-white/10">
                  <div className="mb-4 flex items-center gap-2">
                    <span className="size-2 rounded-full bg-[#172033] dark:bg-slate-300" />
                    <h4 className="text-xs font-extrabold text-[#172033] dark:text-white">
                      Can receive from
                    </h4>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {canReceiveFrom.map((group) => (
                      <span
                        key={group}
                        className="flex size-10 items-center justify-center rounded-full border border-slate-200 bg-[#f1f5f9] text-xs font-black text-[#172033] dark:border-white/10 dark:bg-white/10 dark:text-white"
                      >
                        {group}
                      </span>
                    ))}
                  </div>

                  <p className="mt-3 text-[11px] font-medium text-slate-400">
                    {canReceiveFrom.length} compatible groups
                  </p>
                </div>
              </div>

              <Link
                href={`/search-donors?bloodGroup=${encodeURIComponent(selectedGroup)}`}
                className="group mt-8 flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#e50920] text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(229,9,32,0.16)] transition hover:bg-[#c9001b] hover:shadow-[0_12px_25px_rgba(229,9,32,0.24)]"
              >
                Find {selectedGroup} donors
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom note */}
        <div className="mt-12 flex flex-col gap-4 border-t border-rose-100 pt-7 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#e50920]" />
            <p className="max-w-3xl text-xs leading-6 text-slate-500 dark:text-slate-400">
              Compatibility shown is for red blood cell transfusion.
              Medical professionals must confirm compatibility through
              proper testing before every transfusion.
            </p>
          </div>

          <span className="shrink-0 text-xs font-extrabold text-[#e50920]">
            Every group matters.
          </span>
        </div>
      </div>
    </section>
  );
}
