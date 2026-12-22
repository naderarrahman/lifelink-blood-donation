"use client";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <span className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300">
        <AlertTriangle className="size-5" aria-hidden />
      </span>
      <h2 className="mt-4 font-heading text-xl font-extrabold text-foreground">Unable to load this dashboard view</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Please try again or return to your dashboard home.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Link href="/dashboard"><Button variant="outline">Dashboard Home</Button></Link>
      </div>
    </div>
  );
}
