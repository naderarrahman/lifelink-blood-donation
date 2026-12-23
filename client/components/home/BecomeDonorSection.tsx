import Link from "next/link";
import { ArrowRight, Droplet, HeartHandshake } from "lucide-react";

export function BecomeDonorSection() {
  return (
    <section className="bg-white px-4 py-16 dark:bg-[#111b2d] sm:px-6 lg:px-8 lg:py-20">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#172033] px-6 py-16 sm:px-12 sm:py-20">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full border-[40px] border-white/[0.04]" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-72 rounded-full border-[40px] border-white/[0.04]" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_auto]">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-rose-200">
              <HeartHandshake className="size-4" />
              Be part of something meaningful
            </span>

            <h2 className="mt-6 font-heading text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
              Someone out there
              <span className="block text-[#ff6678]">
                may need your help.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Become part of the LifeLink community and help make blood
              donation connections easier for people across Bangladesh.
            </p>

            <Link
              href="/register"
              className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#e50920] px-6 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition hover:-translate-y-0.5 hover:bg-[#c9001b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#172033]"
            >
              <Droplet className="size-4" />
              Join LifeLink today
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="hidden lg:flex lg:justify-center">
            <div className="flex size-48 items-center justify-center rounded-full border border-white/10 bg-white/5">
              <div className="flex size-32 items-center justify-center rounded-full bg-[#e50920] text-white shadow-2xl shadow-red-950/50">
                <Droplet className="size-20 fill-current" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}