"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Droplet, Mail, MapPin, Phone } from "lucide-react";

export function XLogo({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z" /></svg>
  );
}
export function Footer() {
  // Dashboard is a bounded app-shell (h-dvh, internal scroll): the root
  // footer must not extend its document. Public routes keep the footer.
  const pathname = usePathname();
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) return null;
  return (
    <footer className="bg-[#1C1917] text-stone-200 dark:border-t dark:border-border dark:bg-[#191516]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <p className="flex items-center gap-2"><span className="flex size-9 items-center justify-center rounded-lg bg-[#881337] text-white"><Droplet className="size-5" aria-hidden /></span><span className="font-heading text-xl font-extrabold text-white">LifeLink</span></p>
          <p className="text-sm text-stone-300">Connecting blood donors with people in need across Bangladesh — quickly, safely and with heart.</p>
          <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="LifeLink on X" className="inline-flex size-10 items-center justify-center rounded-full border border-stone-700 hover:bg-stone-800"><XLogo /></a>
        </div>
        <nav aria-label="Discover" className="space-y-2 text-sm">
          <p className="font-heading font-bold text-white">Discover</p>
          <Link className="block hover:text-white" href="/donation-requests">Donation Requests</Link>
          <Link className="block hover:text-white" href="/search-donors">Search Donors</Link>
          <Link className="block hover:text-white" href="/funding">Funding</Link>
        </nav>
        <nav aria-label="Account" className="space-y-2 text-sm">
          <p className="font-heading font-bold text-white">Account</p>
          <Link className="block hover:text-white" href="/register">Join as a donor</Link>
          <Link className="block hover:text-white" href="/login">Login</Link>
          <Link className="block hover:text-white" href="/dashboard">Dashboard</Link>
        </nav>
        <div className="space-y-2 text-sm">
          <p className="font-heading font-bold text-white">Contact</p>
          <p className="flex items-center gap-2"><Phone className="size-4" aria-hidden /> +880 1700-000000</p>
          <p className="flex items-center gap-2"><Mail className="size-4" aria-hidden /> hello@lifelink.org</p>
          <p className="flex items-center gap-2"><MapPin className="size-4" aria-hidden /> Dhaka, Bangladesh</p>
        </div>
      </div>
      <p className="border-t border-stone-800 py-4 text-center text-xs text-stone-400">© {new Date().getFullYear()} LifeLink Blood Donation Network. Every drop counts.</p>
    </footer>
  );
}
