"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Droplet, HandCoins, HeartHandshake, Home, LayoutDashboard, LogOut, Menu, PlusCircle, User, Users, X } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { DashboardProfileContext, loginHref, useProfile } from "@/components/hooks";
import { RoleBadge, UserStatusBadge } from "@/components/ui";
import { DashboardLoadingFrame } from "@/components/DashboardLoadingFrame";
import { canAccessDashboardRoute, resolveDashboardHeader } from "@/components/dashboard-route-meta";
import { ThemeToggle } from "@/components/ThemeToggle";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { profile, ready, profileSettled } = useProfile();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const routeAllowed = profileSettled && profile ? canAccessDashboardRoute(pathname, profile.role) : true;
  useEffect(() => {
    if (ready && !profile) {
      router.replace(loginHref(pathname));
    } else if (profileSettled && profile && !canAccessDashboardRoute(pathname, profile.role)) {
      router.replace("/dashboard");
    }
  }, [ready, profile, profileSettled, router, pathname]);
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) { setPrevPath(pathname); setOpen(false); }
  const contentScrollRef = useRef<HTMLDivElement>(null);
  // Inner scroll container (not the window) resets on navigation.
  useEffect(() => { contentScrollRef.current?.scrollTo({ top: 0 }); }, [pathname]);
  // Single authoritative profile for the whole dashboard subtree: pages read
  // this settled value via context instead of refetching on every mount.
  const dashboardProfile = useMemo(
    () => ({ profile, ready, profileSettled }),
    [profile, ready, profileSettled],
  );
  const sidebarBrand = (
    <div className="flex h-[6.5rem] items-center gap-2 border-b border-border px-5 lg:h-[7.5rem]">
      <span className="flex size-9 items-center justify-center rounded-lg bg-[#881337] text-white"><Droplet className="size-5" aria-hidden /></span>
      <span className="font-heading text-lg font-extrabold text-[#881337] dark:text-rose-300">Life<span className="text-foreground">Link</span></span>
    </div>
  );
  // Personalized metadata only from a settled, route-authorized profile: while
  // unsettled or redirecting an unauthorized route, the header renders skeleton bars.
  const canShowHeaderMeta = profileSettled && !!profile && routeAllowed;
  const headerMeta = resolveDashboardHeader(pathname, canShowHeaderMeta ? profile : null);
  const dashboardHeader = (
    <div className="flex min-h-[6.5rem] shrink-0 items-start gap-2 border-b border-border bg-card px-4 py-4 sm:px-6 lg:min-h-[7.5rem] lg:px-8">
      <button aria-label="Open dashboard menu" aria-expanded={open} onClick={() => setOpen(true)} className="mt-1 rounded-md p-2 hover:bg-secondary lg:hidden"><Menu className="size-5" aria-hidden /></button>
      <div key={pathname} className="min-w-0 motion-safe:animate-in motion-safe:fade-in motion-safe:blur-in-2 motion-safe:duration-200">
        {canShowHeaderMeta ? (
          <>
            <h1 className="truncate font-heading text-[1.75rem] font-extrabold leading-tight text-foreground sm:text-3xl">{headerMeta.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-[15px]">{headerMeta.subtitle}</p>
          </>
        ) : (
          <div aria-hidden="true" className="space-y-2 pt-1">
            <div className="h-7 w-44 max-w-full rounded-md bg-muted motion-safe:animate-pulse" />
            <div className="h-4 w-64 max-w-full rounded bg-muted motion-safe:animate-pulse" />
          </div>
        )}
      </div>
    </div>
  );
  // Fail closed: stable shell chrome (brand + skeleton header, no nav/user/content)
  // while unsettled or redirecting an unauthorized route.
  if (!ready || !profile || !profileSettled || !routeAllowed) return (
    <div className="flex h-dvh overflow-hidden">
      <aside className="hidden w-65 shrink-0 border-r border-border bg-card lg:block" aria-label="Dashboard sidebar">{sidebarBrand}</aside>
      <div className="flex min-w-0 flex-1 flex-col min-h-0">
        {dashboardHeader}
        <div ref={contentScrollRef} className="flex-1 min-h-0 overflow-y-auto">
          <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col p-4 sm:p-6 lg:p-8">
            <DashboardLoadingFrame label="Loading your dashboard…" />
          </div>
        </div>
      </div>
    </div>
  );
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
  const logout = async () => {
    try {
      await signOut();
      toast.success("You have been logged out.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  };
  const sidebar = (
    <div className="flex h-full flex-col">
      {sidebarBrand}
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        {profile.avatar || profile.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={profile.avatar ?? profile.image} alt="" className="size-11 rounded-full object-cover" /> : <span className="flex size-11 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground" aria-hidden>{profile.name?.[0] ?? "U"}</span>}
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{profile.name}</p>
          <p className="flex flex-wrap gap-1 pt-1"><RoleBadge role={role} /><UserStatusBadge status={profile.status} /></p>
        </div>
      </div>
      <nav aria-label="Dashboard" className="flex-1 space-y-1 overflow-y-auto p-3">
        {nav.map((n) => {
          // Exact match, plus nested-route match (e.g. my-donation-requests/[id]/edit
          // highlights its parent item). "/dashboard" itself stays exact-only so it
          // does not appear active on every nested dashboard route.
          const isActive = pathname === n.href || (n.href !== "/dashboard" && !!pathname && pathname.startsWith(`${n.href}/`));
          return (
            <Link key={n.href} href={n.href} aria-current={isActive ? "page" : undefined}
              className={cn("flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-secondary", isActive && "bg-accent text-accent-foreground")}>
              <n.icon className="size-4.5 shrink-0" aria-hidden />{n.label}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-2 border-t border-border p-3">
        <ThemeToggle variant="segmented" />
        <Link href="/" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-secondary"><Home className="size-4.5" aria-hidden /> Home</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium hover:bg-secondary"><LogOut className="size-4.5" aria-hidden /> Logout</button>
      </div>
    </div>
  );
  return (
    <div className="flex h-dvh overflow-hidden">
      <aside className="hidden w-65 shrink-0 border-r border-border bg-card lg:block" aria-label="Dashboard sidebar">{sidebar}</aside>
      <div className="flex min-w-0 flex-1 flex-col min-h-0">
        {dashboardHeader}
        {open ? (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
            <button aria-label="Close menu" className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-72 bg-card shadow-lg">
              <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute right-2 top-2 z-10 rounded-md p-2 hover:bg-secondary"><X className="size-5" aria-hidden /></button>
              {sidebar}
            </div>
          </div>
        ) : null}
        <DashboardProfileContext.Provider value={dashboardProfile}>
          <div ref={contentScrollRef} className="flex-1 min-h-0 overflow-y-auto">
            <div key={pathname} className="mx-auto flex min-h-full w-full max-w-6xl flex-col p-4 motion-safe:animate-in motion-safe:fade-in motion-safe:blur-in-2 motion-safe:duration-200 sm:p-6 lg:p-8" data-dashboard-content>{children}</div>
          </div>
        </DashboardProfileContext.Provider>
      </div>
    </div>
  );
}
