
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Droplet,
  Heart,
  MapPin,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

const bloodGroups = [
  { group: "A+", position: "left-1/2 top-0 -translate-x-1/2" },
  { group: "B+", position: "right-[5%] top-[19%]" },
  { group: "AB+", position: "right-[0%] top-[57%]" },
  { group: "A-", position: "left-[5%] bottom-[17%]" },
  { group: "O+", position: "left-[7%] top-[20%]" },
];

export function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#fffafa] dark:bg-[#111b2d]">
      {/* Background glow */}
      <div className="pointer-events-none absolute right-0 top-0 -z-10 size-[650px] rounded-full bg-[#ffe4e9]/70 blur-[100px] dark:bg-red-500/10" />
      <div className="pointer-events-none absolute -bottom-48 left-1/3 -z-10 size-[500px] rounded-full bg-rose-100/70 blur-[100px] dark:bg-rose-500/5" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-24 pt-16 sm:px-6 lg:min-h-[690px] lg:grid-cols-[0.98fr_1.02fr] lg:gap-4 lg:px-8 lg:pb-20 lg:pt-20">
        {/* LEFT CONTENT */}
        <div className="relative z-20">
          <div className="inline-flex items-center gap-2.5 rounded-full bg-[#ffe9ed] px-4 py-2.5 text-[#d50920] dark:bg-red-500/10 dark:text-red-300">
            <Droplet className="size-5 fill-current" />
            <span className="text-xs font-extrabold tracking-tight sm:text-sm">
              Bangladesh Blood Donation Network
            </span>
          </div>

          <h1 className="mt-7 max-w-[650px] font-heading text-[2.8rem] font-black leading-[1.06] tracking-[-0.055em] text-[#172033] dark:text-white sm:text-6xl lg:text-[4.35rem]">
            Donate Blood,
            <span className="block">Give Someone a</span>
            <span className="relative mt-1 block text-[#d50920]">
              Second Chance.
              <span className="absolute -bottom-2 left-0 h-[3px] w-[90%] rounded-full bg-gradient-to-r from-[#e50920] to-transparent" />
            </span>
          </h1>

          <p className="mt-8 max-w-[570px] text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-lg">
            A simple act of donating blood can save a life. Connect with
            donors, respond to urgent requests, and be part of a
            compassionate community across Bangladesh.
          </p>

          {/* CTA */}
          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/register"
              className="group inline-flex h-[58px] items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#fa1235] to-[#d90020] px-7 text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(229,9,32,0.22)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(229,9,32,0.3)]"
            >
              <Droplet className="size-5 fill-white" />
              Become a Donor
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/search-donors"
              className="inline-flex h-[58px] items-center justify-center gap-3 rounded-full border-2 border-[#e50920] bg-white/70 px-7 text-sm font-extrabold text-[#c9001b] transition duration-300 hover:-translate-y-1 hover:bg-[#fff0f2] dark:bg-transparent dark:text-red-300"
            >
              <Search className="size-5" />
              Find Blood Donors
            </Link>
          </div>

          {/* Trust highlights */}
          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="size-8 text-[#e50920]" />
              <div>
                <p className="text-sm font-extrabold text-[#172033] dark:text-white">
                  Trusted
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  & Secure
                </p>
              </div>
            </div>

            <div className="h-12 w-px bg-rose-200 dark:bg-white/10" />

            <div className="flex items-center gap-3">
              <Users className="size-8 text-[#e50920]" />
              <div>
                <p className="text-sm font-extrabold text-[#172033] dark:text-white">
                  Nationwide
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Community
                </p>
              </div>
            </div>

            <div className="h-12 w-px bg-rose-200 dark:bg-white/10" />

            <div className="flex items-center gap-3">
              <Heart className="size-8 text-[#e50920]" />
              <div>
                <p className="text-sm font-extrabold text-[#172033] dark:text-white">
                  Real People
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Real Help
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT ILLUSTRATION */}
        <div className="relative mx-auto flex min-h-[460px] w-full max-w-[590px] items-center justify-center sm:min-h-[560px]">
          {/* Pink background circle */}
          <div className="absolute left-1/2 top-1/2 size-[390px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#fff0f3] to-[#ffe0e7] dark:from-red-500/10 dark:to-red-500/5 sm:size-[510px]" />

          {/* Orbit */}
          <div className="absolute left-1/2 top-1/2 size-[310px] -translate-x-1/2 -translate-y-1/2 animate-[spin_35s_linear_infinite] rounded-full border border-dashed border-[#ef9ca9]/60 sm:size-[400px]" />

          {/* Orbit particles */}
          <div className="absolute left-[18%] top-[26%] size-3 rounded-full bg-[#e50920] shadow-[0_0_14px_rgba(229,9,32,0.4)]" />
          <div className="absolute right-[16%] top-[20%] size-3 rounded-full bg-[#e50920]" />
          <div className="absolute bottom-[25%] left-[22%] size-3 rounded-full bg-[#e50920]" />
          <div className="absolute bottom-[24%] right-[17%] size-3 rounded-full bg-[#e50920]" />

          {/* Blood groups */}
          {bloodGroups.map(({ group, position }) => (
            <div
              key={group}
              className={`absolute z-20 flex size-12 animate-[float_5s_ease-in-out_infinite] items-center justify-center rounded-2xl bg-white text-lg font-black text-[#c9001b] shadow-[0_10px_30px_rgba(23,32,51,0.09)] dark:bg-[#253248] dark:text-red-300 sm:size-[62px] sm:text-2xl ${position}`}
            >
              {group}
            </div>
          ))}

          {/* Main blood drop */}
          <div className="relative z-10 flex size-[230px] animate-[float_5s_ease-in-out_infinite] items-center justify-center sm:size-[320px]">
            <div className="absolute inset-0 rounded-full bg-[#e50920]/20 blur-[65px]" />

            <svg
              viewBox="0 0 300 360"
              className="relative z-10 size-full overflow-visible drop-shadow-[0_25px_25px_rgba(190,0,30,0.25)]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Decorative blood drop illustration"
              role="img"
            >
              <defs>
                <linearGradient id="bloodGradient" x1="65" y1="30" x2="240" y2="330" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#ff6375" />
                  <stop offset="0.42" stopColor="#f20b2d" />
                  <stop offset="1" stopColor="#ad001c" />
                </linearGradient>
                <linearGradient id="bloodHighlight" x1="90" y1="70" x2="175" y2="270" gradientUnits="userSpaceOnUse">
                  <stop stopColor="white" stopOpacity=".85" />
                  <stop offset="1" stopColor="white" stopOpacity="0" />
                </linearGradient>
              </defs>

              <path
                d="M150 12C150 12 27 166 27 235C27 303 81 346 150 346C219 346 273 303 273 235C273 166 150 12 150 12Z"
                fill="url(#bloodGradient)"
                stroke="#ff8998"
                strokeWidth="4"
              />
              <path
                d="M150 35C150 35 57 172 57 235C57 286 92 318 139 326"
                stroke="url(#bloodHighlight)"
                strokeWidth="9"
                strokeLinecap="round"
                opacity=".8"
              />
              <ellipse
                cx="104"
                cy="135"
                rx="24"
                ry="62"
                transform="rotate(31 104 135)"
                fill="white"
                fillOpacity=".12"
                filter="blur(10px)"
              />
            </svg>

            {/* Heartbeat line */}
            <svg
              viewBox="0 0 360 100"
              className="absolute left-1/2 top-1/2 z-20 w-[120%] -translate-x-1/2 -translate-y-1/2 overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M0 55H95L119 55L137 23L158 82L181 5L204 70L220 55H360"
                stroke="white"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]"
              />
            </svg>
          </div>

          {/* Urgent request card */}
          <div className="absolute left-0 top-[37%] z-30 w-[190px] animate-[float_6s_ease-in-out_infinite] rounded-2xl border border-rose-100 bg-white/95 p-3.5 shadow-[0_15px_40px_rgba(23,32,51,0.12)] backdrop-blur-md dark:border-white/10 dark:bg-[#202c40]/95 sm:left-[-5px] sm:w-[220px]">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-full bg-[#fff0f2] text-[#e50920]">
                <Droplet className="size-4 fill-current" />
              </span>
              <span className="text-xs font-extrabold text-[#e50920]">
                Urgent Request
              </span>
            </div>
            <p className="mt-2 text-sm font-extrabold text-[#172033] dark:text-white">
              O+ Blood Needed
            </p>
            <div className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <MapPin className="size-3.5" />
              Dhaka
            </div>
          </div>

          {/* Donor found card */}
          <div className="absolute bottom-[19%] right-0 z-30 flex animate-[float_7s_ease-in-out_infinite] items-center gap-2.5 rounded-2xl border border-rose-100 bg-white/95 p-3.5 shadow-[0_15px_40px_rgba(23,32,51,0.12)] backdrop-blur-md dark:border-white/10 dark:bg-[#202c40]/95 sm:right-[-5px]">
            <span className="flex size-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="size-5" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-emerald-600">
                Donor Found
              </p>
              <p className="mt-1 text-xs font-semibold text-[#172033] dark:text-white">
                B+ Donation Completed
              </p>
            </div>
            <Heart className="ml-1 size-5 text-[#e50920]" />
          </div>

          {/* Platform base */}
          <div className="absolute bottom-[7%] left-1/2 h-8 w-[68%] -translate-x-1/2 rounded-[50%] bg-[#e50920]/10 blur-xl" />
          <div className="absolute bottom-[7%] left-1/2 h-5 w-[65%] -translate-x-1/2 rounded-[50%] border border-rose-200 bg-white/80 shadow-[0_12px_25px_rgba(229,9,32,0.1)] dark:border-white/10 dark:bg-white/5 sm:h-7" />
        </div>
      </div>

      {/* Bottom pink wave */}
      <div className="pointer-events-none absolute bottom-0 left-0 w-full overflow-hidden leading-none">
        <svg
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          className="h-[55px] w-full sm:h-[75px]"
          aria-hidden="true"
        >
          <path
            d="M0 45C180 110 320 95 500 55C700 8 770 10 940 48C1120 88 1270 4 1440 25V100H0Z"
            fill="#ffdce3"
            fillOpacity=".8"
          />
          <path
            d="M0 68C180 120 350 105 540 68C760 20 850 35 1010 65C1190 100 1310 30 1440 45V100H0Z"
            fill="#ffb8c5"
            fillOpacity=".35"
          />
        </svg>
      </div>
    </section>
  );
}
