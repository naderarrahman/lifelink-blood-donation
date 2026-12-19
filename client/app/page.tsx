import Link from "next/link";
import { CalendarCheck, Droplet, HeartPulse, Mail, MapPin, Phone, Search, ShieldCheck, Users } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { BLOOD_GROUPS } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { BloodBadge } from "@/components/ui";

const FEATURES = [
  { icon: Users, title: "Find donors near you", body: "Search verified donors by blood group, district and upazila — results appear only when you search, and blocked accounts are excluded." },
  { icon: CalendarCheck, title: "Clear, urgent requests", body: "Every request shows the hospital, exact location, date and time up front, so a donor can respond in seconds when minutes matter." },
  { icon: ShieldCheck, title: "Safe and accountable", body: "Role-based dashboards, atomic donation claims and verified funding keep the community trustworthy for donors, volunteers and admins." },
];
const STEPS = [
  { n: 1, title: "Join as a donor", body: "Register with your blood group and area so nearby requests can reach you." },
  { n: 2, title: "Respond to a request", body: "Browse pending requests, open one, and confirm — it moves to in-progress with your details attached." },
  { n: 3, title: "Donate and update", body: "Give blood at the hospital named in the request, then mark the donation done." },
];
export default function HomePage() {
  return (
    <>
      <section className="bg-[#FFF1F2]/60">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-3 py-1 text-xs font-bold text-[#881337]"><HeartPulse className="size-4" aria-hidden /> BLOOD DONATION NETWORK</p>
            <h1 className="mt-4 font-heading text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl">Connecting blood donors. Saving lives.</h1>
            <p className="mt-4 max-w-prose text-lg leading-relaxed text-muted-foreground">LifeLink helps patients, donors and volunteers coordinate urgent blood requests across Bangladesh — from Dhaka to the smallest upazila.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/register"><Button className="h-11 px-6"><Droplet className="size-4" aria-hidden /> Join as a donor</Button></Link>
              <Link href="/search-donors"><Button variant="outline" className="h-11 px-6"><Search className="size-4" aria-hidden /> Search Donors</Button></Link>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">One donation can save up to three lives. Registration takes a minute.</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm" aria-label="Blood group compatibility quick reference">
            <h2 className="font-heading text-xl font-bold">Every group has a hero</h2>
            <p className="mt-1 text-sm text-muted-foreground">All eight groups are welcome on LifeLink. Rare groups such as AB− and O− are especially precious in emergencies.</p>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {BLOOD_GROUPS.map((g) => <div key={g} className="flex justify-center rounded-lg bg-secondary py-3"><BloodBadge group={g} /></div>)}
            </div>
            <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
              <li><strong className="text-foreground">O− universal donor:</strong> can give to any group.</li>
              <li><strong className="text-foreground">AB+ universal recipient:</strong> can receive from any group.</li>
              <li><strong className="text-foreground">Wait at least 3 months</strong> between whole-blood donations.</li>
            </ul>
            <Link href="/donation-requests" className="mt-5 inline-block text-sm font-bold text-[#881337] underline underline-offset-4">See pending donation requests →</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="featured">
        <h2 id="featured" className="text-center font-heading text-3xl font-extrabold">Built for the moment it matters</h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-muted-foreground">A focused platform for urgent blood coordination — no noise, just donors, requests and timely help.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {FEATURES.map((f) => (
            <article key={f.title} className="flex h-full flex-col rounded-xl border border-border bg-card p-6">
              <span className="flex size-12 items-center justify-center rounded-lg bg-rose-50 text-[#881337]"><f.icon className="size-6" aria-hidden /></span>
              <h3 className="mt-4 font-heading text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-white" aria-labelledby="how">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <h2 id="how" className="text-center font-heading text-3xl font-extrabold">How it works</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="flex h-full flex-col rounded-xl border border-border bg-[#FAF8F5] p-6">
                <span className="font-heading text-3xl font-extrabold text-[#881337]" aria-hidden>{s.n}</span>
                <h3 className="mt-2 font-heading text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20" aria-labelledby="contact">
        <div>
          <h2 id="contact" className="font-heading text-3xl font-extrabold">Contact us</h2>
          <p className="mt-3 max-w-prose text-muted-foreground">Questions, corrections or a hospital partnership? Reach the LifeLink team — we reply to every message stored through this form.</p>
          <p className="mt-6 flex items-center gap-2 font-bold"><Phone className="size-5 text-[#881337]" aria-hidden /> +880 1700-000000</p>
          <p className="mt-2 flex items-center gap-2 text-muted-foreground"><Mail className="size-5 text-[#881337]" aria-hidden /> hello@lifelink.org</p>
          <p className="mt-2 flex items-center gap-2 text-muted-foreground"><MapPin className="size-5 text-[#881337]" aria-hidden /> Dhaka, Bangladesh</p>
          <p className="mt-4 text-sm text-muted-foreground">For a life-threatening emergency, contact your nearest hospital or blood bank directly — LifeLink coordinates donors but is not an emergency service.</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-6"><ContactForm /></div>
      </section>
    </>
  );
}
