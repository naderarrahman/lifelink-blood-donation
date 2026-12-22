"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, CalendarCheck, Clock, Eye, MapPin, ShieldCheck, Users } from "lucide-react";
import { api } from "@/lib/api";
import type { DonationRequest, Paged } from "@/lib/types";
import { BloodBadge } from "@/components/ui";
import { Button } from "@/components/ui/button";

const FEATURES = [
  { icon: Users, title: "Find donors near you", body: "Search verified donors by blood group, district and upazila — results appear only when you search, and blocked accounts are excluded." },
  { icon: CalendarCheck, title: "Clear, urgent requests", body: "Every request shows the hospital, exact location, date and time up front, so a donor can respond in seconds when minutes matter." },
  { icon: ShieldCheck, title: "Safe and accountable", body: "Role-based dashboards, atomic donation claims and verified funding keep the community trustworthy for donors, volunteers and admins." },
];

/**
 * Landing featured section (PUB-03): shows real pending requests from the
 * public endpoint when available; otherwise falls back to the platform
 * feature cards. No fabricated data — cards only render fetched requests.
 */
export function FeaturedRequests() {
  const [items, setItems] = useState<DonationRequest[] | null>(null);
  useEffect(() => {
    let alive = true;
    api.publicGet<Paged<DonationRequest>>("/api/donation-requests/public?page=1&limit=3")
      .then((d) => { if (alive) setItems(d.items ?? []); })
      .catch(() => { if (alive) setItems([]); });
    return () => { alive = false; };
  }, []);

  if (items && items.length > 0) {
    return (
      <>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {items.map((r) => (
            <article key={r.id} className="flex h-full flex-col rounded-xl border border-border bg-card p-6">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-heading text-lg font-bold">{r.recipientName}</h3><BloodBadge group={r.bloodGroup} />
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="size-4 text-[#881337] dark:text-rose-300" aria-hidden />{r.recipientUpazila}, {r.recipientDistrict}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm tabular-nums text-muted-foreground"><Calendar className="size-4 text-[#881337] dark:text-rose-300" aria-hidden />{r.donationDate}<span className="inline-flex items-center gap-1 pl-2"><Clock className="size-4 text-[#881337] dark:text-rose-300" aria-hidden />{r.donationTime}</span></p>
              <div className="mt-auto pt-5"><Link href={`/donation-requests/${r.id}`}><Button className="w-full"><Eye className="size-4" aria-hidden /> View Details</Button></Link></div>
            </article>
          ))}
        </div>
        <p className="mt-6 text-center"><Link href="/donation-requests" className="text-sm font-bold text-[#881337] underline underline-offset-4 dark:text-rose-300">See all pending donation requests →</Link></p>
      </>
    );
  }

  return (
    <div className="mt-10 grid gap-6 md:grid-cols-3">
      {FEATURES.map((f) => (
        <article key={f.title} className="flex h-full flex-col rounded-xl border border-border bg-card p-6">
          <span className="flex size-12 items-center justify-center rounded-lg bg-accent text-accent-foreground"><f.icon className="size-6" aria-hidden /></span>
          <h3 className="mt-4 font-heading text-lg font-bold">{f.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
        </article>
      ))}
    </div>
  );
}
