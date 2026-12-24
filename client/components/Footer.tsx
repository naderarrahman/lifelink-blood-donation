
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Droplet,
  Mail,
  MapPin,
  Phone,
  Heart,
  Globe,
} from "lucide-react";

export function XLogo({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z" />
    </svg>
  );
}

function GitHubIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.08c-3.09.67-3.74-1.31-3.74-1.31-.5-1.28-1.23-1.62-1.23-1.62-1-.69.08-.68.08-.68 1.1.08 1.68 1.13 1.68 1.13.98 1.67 2.56 1.19 3.19.91.1-.71.38-1.19.69-1.46-2.47-.28-5.07-1.24-5.07-5.5 0-1.22.44-2.21 1.13-2.99-.11-.28-.49-1.42.11-2.95 0 0 .92-.29 3.05 1.14a10.6 10.6 0 0 1 5.56 0c2.12-1.43 3.04-1.14 3.04-1.14.61 1.53.23 2.67.12 2.95.7.78 1.12 1.77 1.12 2.99 0 4.27-2.6 5.21-5.08 5.49.4.35.75 1.02.75 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
    </svg>
  );
}

function LinkedInIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.34H4.98V9.37h2.95v8.97ZM6.46 8.14a1.71 1.71 0 1 1 0-3.42 1.71 1.71 0 0 1 0 3.42Zm11.88 10.2h-2.95v-4.36c0-1.04-.02-2.38-1.45-2.38-1.45 0-1.67 1.13-1.67 2.3v4.44H9.32V9.37h2.83v1.23h.04c.39-.74 1.36-1.52 2.8-1.52 3 0 3.55 1.97 3.55 4.53v4.73Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    label: "Portfolio",
    href: "https://nader-ar-rahman.vercel.app",
    icon: Globe,
  },
  {
    label: "GitHub",
    href: "https://github.com/naderarrahman",
    icon: GitHubIcon,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/naderarrahman",
    icon: LinkedInIcon,
  },
  {
    label: "Email",
    href: "mailto:naderarrahman.dev@gmail.com",
    icon: Mail,
  },
];

export function Footer() {
  const pathname = usePathname();

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    return null;
  }

  return (
    <footer className="relative overflow-hidden bg-[#111b2d] text-slate-300">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-rose-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-1/4 size-96 rounded-full bg-blue-500/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8 lg:pt-20">
        {/* Main footer */}
        <div className="grid gap-12 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.8fr_1fr] lg:gap-10">
          {/* Brand & social */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#e50920] shadow-lg shadow-red-950/30">
                <Droplet className="size-6 fill-white text-white" />
              </span>

              <span className="font-heading text-3xl font-extrabold tracking-tight text-white">
                Life<span className="text-[#e50920]">Link</span>
              </span>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-7 text-slate-400">
              Connecting blood donors with people in need across Bangladesh.
              Together, we can make every drop count and bring hope to those
              who need it most.
            </p>

            <div className="mt-7">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                Connect with me
              </p>

              <div className="flex flex-wrap gap-2.5">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target={social.label === "Email" ? undefined : "_blank"}
                      rel={social.label === "Email" ? undefined : "noreferrer"}
                      aria-label={social.label}
                      title={social.label}
                      className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-all duration-300 hover:-translate-y-1 hover:border-[#e50920] hover:bg-[#e50920] hover:text-white"
                    >
                      <Icon className="size-[17px]" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Discover */}
          <nav aria-label="Discover">
            <h3 className="font-heading text-sm font-bold text-white">
              Explore LifeLink
            </h3>

            <ul className="mt-6 space-y-4 text-sm">
              <li>
                <Link className="transition-colors hover:text-[#ff5265]" href="/donation-requests">
                  Donation Requests
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-[#ff5265]" href="/search-donors">
                  Find Blood Donors
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-[#ff5265]" href="/funding">
                  Support Funding
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-[#ff5265]" href="/register">
                  Become a Donor
                </Link>
              </li>
            </ul>
          </nav>

          {/* Account */}
          <nav aria-label="Account">
            <h3 className="font-heading text-sm font-bold text-white">
              Your Account
            </h3>

            <ul className="mt-6 space-y-4 text-sm">
              <li>
                <Link className="transition-colors hover:text-[#ff5265]" href="/login">
                  Sign In
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-[#ff5265]" href="/register">
                  Create Account
                </Link>
              </li>
              <li>
                {/* prefetch disabled: this footer renders while logged out, and
                    prefetching /dashboard would execute its auth-redirecting
                    layout before the user has a session. */}
                <Link className="transition-colors hover:text-[#ff5265]" href="/dashboard" prefetch={false}>
                  Dashboard
                </Link>
              </li>
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="font-heading text-sm font-bold text-white">
              Get in Touch
            </h3>

            <div className="mt-6 space-y-5 text-sm">
              <a
                href="mailto:naderarrahman.dev@gmail.com"
                className="group flex items-start gap-3"
              >
                <Mail className="mt-0.5 size-4 shrink-0 text-[#e50920]" />
                <span className="break-all transition-colors group-hover:text-white">
                  naderarrahman.dev@gmail.com
                </span>
              </a>

              <p className="flex items-start gap-3 text-slate-400">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#e50920]" />
                Bangladesh
              </p>
            </div>

            <Link
              href="/search-donors"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#e50920] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-red-950/20 transition-all hover:-translate-y-0.5 hover:bg-[#c9071b]"
            >
              Find a Blood Donor
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 pt-7 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} LifeLink Blood Donation Network.
            All rights reserved.
          </p>

          <p className="inline-flex items-center gap-2 text-xs font-medium text-slate-400">
            Made with <Heart className="size-3.5 fill-[#e50920] text-[#e50920]" /> for humanity.
          </p>
        </div>
      </div>
    </footer>
  );
}
