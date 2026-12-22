import Link from "next/link";
import { Droplet } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
        <Droplet className="size-6" aria-hidden />
      </span>
      <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#881337] dark:text-rose-300">404 — Page Not Found</p>
      <h1 className="mt-2 font-heading text-3xl font-extrabold text-foreground">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        The link may be broken or the page may have been moved. You can return home or browse active blood donation requests.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/"><Button>Back to Home</Button></Link>
        <Link href="/donation-requests"><Button variant="outline">Donation Requests</Button></Link>
      </div>
    </div>
  );
}
