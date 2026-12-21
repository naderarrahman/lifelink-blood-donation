"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Droplet, HandCoins, HeartHandshake, Home, LayoutDashboard, LogOut, Menu, PlusCircle, User, Users, X } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { loginHref, useProfile } from "@/components/hooks";
import { RoleBadge, Spinner, UserStatusBadge } from "@/components/ui";
import { cn } from "@/lib/utils";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { profile, ready, profileSettled } = useProfile();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { if (ready && !profile) router.replace(loginHref(pathname)); }, [ready, profile, router, pathname]);
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) { setPrevPath(pathname); setOpen(false); }
  // Fail closed: no nav/actions until the authoritative profile (role) has settled.
  if (!ready || !profile || !profileSettled) return <Spinner label="Loading your dashboard…" />;
  const role = profile.role;
  const nav = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, show: true },
    { href: "/dashboard/profile", label: "Profile", icon: User, show: true },
    { href: "/dashboard/create-donation-request", label: "Create Donation Request", icon: PlusCircle, show: role === "donor" || role === "admin" },
    { href: "/dashboard/my-donation-requests", label: "My Donation Requests", icon: Droplet, show: role === "donor" || role === "admin" },
    { href: "/dashboard/all-blood-donation-request", label: "All Blood Donation Requests", icon: HeartHandshake, show: role === "admin" || role === "volunteer" },
    { href: "/dashboard/all-users", label: "All Users", icon: Users, show: role === "admin" },
    { href: "/funding", label: "Funding", icon: HandCoins, show: true },
  ].filter((n) => n.show);
  const logout = async () => { await signOut(); router.push("/"); router.refresh(); };
  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-border px-5 py-4">
        <span className="flex size-9 items-center justify-center rounded-lg bg-[#881337] text-white"><Droplet className="size-5" aria-hidden /></span>
        <span className="font-heading text-lg font-extrabold text-[#881337]">Life<span className="text-foreground">Link</span></span>
      </div>
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        {profile.avatar || profile.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={profile.avatar ?? profile.image} alt="" className="size-11 rounded-full object-cover" /> : <span className="flex size-11 items-center justify-center rounded-full bg-rose-50 font-bold text-[#881337]" aria-hidden>{profile.name?.[0] ?? "U"}</span>}
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{profile.name}</p>
          <p className="flex flex-wrap gap-1 pt-1"><RoleBadge role={role} /><UserStatusBadge status={profile.status} /></p>
        </div>
      </div>
      <nav aria-label="Dashboard" className="flex-1 space-y-1 overflow-y-auto p-3">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} aria-current={pathname === n.href ? "page" : undefined}
            className={cn("flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-secondary", pathname === n.href && "bg-rose-50 text-[#881337]")}>
            <n.icon className="size-4.5 shrink-0" aria-hidden />{n.label}
          </Link>
        ))}
      </nav>
      <div className="space-y-1 border-t border-border p-3">
        <Link href="/" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-secondary"><Home className="size-4.5" aria-hidden /> Home</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium hover:bg-secondary"><LogOut className="size-4.5" aria-hidden /> Logout</button>
      </div>
    </div>
  );
  return (
    <div className="lg:flex">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-65 shrink-0 border-r border-border bg-card lg:block" aria-label="Dashboard sidebar">{sidebar}</aside>
      <div className="min-w-0 flex-1">
        <div className="flex h-14 items-center gap-2 border-b border-border bg-card px-4 lg:hidden">
          <button aria-label="Open dashboard menu" aria-expanded={open} onClick={() => setOpen(true)} className="rounded-md p-2 hover:bg-secondary"><Menu className="size-5" aria-hidden /></button>
          <span className="font-heading font-bold">Dashboard</span>
        </div>
        {open ? (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
            <button aria-label="Close menu" className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-72 bg-card shadow-lg">
              <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute right-2 top-2 z-10 rounded-md p-2 hover:bg-secondary"><X className="size-5" aria-hidden /></button>
              {sidebar}
            </div>
          </div>
        ) : null}
        <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8" data-dashboard-content>{children}</div>
      </div>
    </div>
  );
}
