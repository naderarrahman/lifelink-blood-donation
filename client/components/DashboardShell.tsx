
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ChevronDown,
  Droplet,
  HandCoins,
  HeartHandshake,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  User,
  Users,
  X,
} from "lucide-react";

import { signOut } from "@/lib/auth-client";
import {
  DashboardProfileContext,
  loginHref,
  useProfile,
} from "@/components/hooks";
import { DashboardLoadingFrame } from "@/components/DashboardLoadingFrame";
import {
  canAccessDashboardRoute,
  resolveDashboardHeader,
} from "@/components/dashboard-route-meta";
import { ThemeToggle } from "@/components/ThemeToggle";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, ready, profileSettled } = useProfile();
  const router = useRouter();
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const contentScrollRef = useRef<HTMLDivElement>(null);

  const routeAllowed =
    profileSettled && profile
      ? canAccessDashboardRoute(pathname, profile.role)
      : true;

  // `ready` from useProfile is true only once the session has settled as
  // genuinely absent (initial fetch done, plus one retry after a transient
  // session error) — never on a still-retrying or failed first fetch.
  useEffect(() => {
    if (ready && !profile) {
      router.replace(loginHref(pathname));
    } else if (
      profileSettled &&
      profile &&
      !canAccessDashboardRoute(pathname, profile.role)
    ) {
      router.replace("/dashboard");
    }
  }, [ready, profile, profileSettled, router, pathname]);

  useEffect(() => {
    contentScrollRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  // Dashboard-scoped document scroll lock: the shell is a fixed-height app
  // layout whose <main> is the only vertical scroller. Locking document
  // overflow while mounted prevents a second (document) scrollbar; the
  // exact previous inline overflow styles are restored on unmount, so
  // public pages keep normal document scrolling. Safe under Strict Mode
  // double-mount: cleanup restores the captured values before re-locking.
  useEffect(() => {
    const docEl = document.documentElement;
    const prevOverflow = docEl.style.overflow;
    const prevOverflowY = docEl.style.overflowY;
    docEl.style.overflow = "hidden";
    return () => {
      docEl.style.overflow = prevOverflow;
      docEl.style.overflowY = prevOverflowY;
    };
  }, []);

  const dashboardProfile = useMemo(
    () => ({ profile, ready, profileSettled }),
    [profile, ready, profileSettled]
  );

  const canShowHeaderMeta =
    profileSettled && !!profile && routeAllowed;

  const headerMeta = resolveDashboardHeader(
    pathname,
    canShowHeaderMeta ? profile : null
  );

  const sidebarBrand = (
    <Link
      href="/"
      aria-label="LifeLink home"
      onClick={() => setOpen(false)}
      className="group flex h-[82px] shrink-0 items-center border-b border-white/[0.06] px-6 transition-colors hover:bg-white/[0.025]"
    >
      <div className="flex items-center gap-3">
        <div className="relative flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-red-700 shadow-lg shadow-red-950/20 transition-transform duration-200 group-hover:scale-105">
          <Droplet
            className="size-[22px] fill-white text-white"
            strokeWidth={1.8}
            aria-hidden
          />
          <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-[#111b2d] bg-emerald-400" />
        </div>

        <div>
          <p className="font-heading text-[21px] font-extrabold tracking-tight text-white">
            Life<span className="text-rose-400">Link</span>
          </p>
          <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[2px] text-slate-400">
            Donation Network
          </p>
        </div>
      </div>
    </Link>
  );

  const dashboardHeader = (
    <header className="relative z-20 flex min-h-[88px] shrink-0 items-center justify-between gap-3 border-b border-slate-200/70 bg-white px-4 sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-[#111b2d]">
      {/* Page heading */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open dashboard menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:border-rose-200 hover:text-rose-600 dark:border-slate-700 dark:text-white lg:hidden"
        >
          <Menu className="size-5" aria-hidden />
        </button>

        <div
          key={pathname}
          className="min-w-0 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
        >
          <div className="mb-1 flex items-center gap-2">
            <Activity className="size-3.5 text-rose-600" aria-hidden />
            <span className="text-[9px] font-bold uppercase tracking-[1.8px] text-slate-400">
              LifeLink Workspace
            </span>
          </div>

          {canShowHeaderMeta ? (
            <>
              <h1 className="truncate font-heading text-xl font-extrabold leading-tight tracking-tight text-[#172033] sm:text-2xl dark:text-white">
                {headerMeta.title}
              </h1>
              <p className="mt-1 hidden text-xs text-slate-500 sm:block dark:text-slate-400">
                {headerMeta.subtitle}
              </p>
            </>
          ) : (
            <div aria-hidden="true" className="space-y-2">
              <div className="h-6 w-44 max-w-full animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700" />
              <div className="h-3 w-52 max-w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            </div>
          )}
        </div>
      </div>

      {/* Header controls */}
      {profile && profileSettled && (
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Theme toggle */}
          <div className="flex size-10 items-center justify-center rounded-full border border-slate-700/80 bg-[#111b2d] text-white shadow-sm transition-colors duration-200 hover:border-slate-600 hover:bg-[#172438]">
            <ThemeToggle variant="compact" />
          </div>

          {/* Profile capsule */}
          <div className="group flex items-center gap-2 rounded-full border border-slate-700/80 bg-[#111b2d] py-1 pl-1 pr-2.5 shadow-sm transition-colors duration-200 hover:border-slate-600 hover:bg-[#172438]">
            {profile.avatar || profile.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar ?? profile.image}
                alt=""
                className="size-9 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rose-600 text-sm font-extrabold text-white">
                {profile.name?.[0]?.toUpperCase() ?? "U"}
              </div>
            )}

            <div className="hidden min-w-0 sm:block">
              <p className="max-w-28 truncate text-xs font-bold text-white">
                {profile.name}
              </p>

              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="text-[10px] capitalize text-slate-300">
                  {profile.role}
                </span>

                <span
                  title={
                    String(profile.status).toLowerCase() === "blocked"
                      ? "Blocked"
                      : "Active"
                  }
                  aria-label={
                    String(profile.status).toLowerCase() === "blocked"
                      ? "Blocked"
                      : "Active"
                  }
                  className={cn(
                    "size-2 shrink-0 rounded-full",
                    String(profile.status).toLowerCase() === "blocked"
                      ? "bg-red-500"
                      : "bg-emerald-400"
                  )}
                />
              </div>
            </div>

            <ChevronDown
              className="size-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-y-0.5"
              aria-hidden
            />
          </div>
        </div>
      )}
    </header>
  );

  if (!ready || !profile || !profileSettled || !routeAllowed) {
    return (
      <div className="dashboard-shell-root flex overflow-hidden bg-[#f6f8fc] dark:bg-[#0b1220]">
        <aside className="hidden w-[270px] shrink-0 bg-[#111b2d] lg:block">
          {sidebarBrand}
        </aside>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {dashboardHeader}

          <div
            ref={contentScrollRef}
            className="min-h-0 flex-1 overflow-y-auto"
          >
            <DashboardLoadingFrame label="Preparing your dashboard..." />
          </div>
        </div>
      </div>
    );
  }

  const role = profile.role;

  const nav = [
    {
      href: "/dashboard",
      label: "Overview",
      icon: LayoutDashboard,
      show: true,
    },
    {
      href: "/dashboard/profile",
      label: "My Profile",
      icon: User,
      show: true,
    },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Request",
      icon: PlusCircle,
      show: role === "donor" || role === "admin",
    },
    {
      href: "/dashboard/my-donation-requests",
      label: "My Requests",
      icon: Droplet,
      show: role === "donor" || role === "admin",
    },
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Requests",
      icon: HeartHandshake,
      show: role === "admin" || role === "volunteer",
    },
    {
      href: "/dashboard/all-users",
      label: "Manage Users",
      icon: Users,
      show: role === "admin",
    },
    {
      href: "/funding",
      label: "Funding",
      icon: HandCoins,
      show: true,
    },
  ].filter((item) => item.show);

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
    <div className="flex h-full min-h-0 flex-col bg-[#111b2d] text-white">
      {sidebarBrand}

      <div className="px-6 pb-3 pt-7">
        <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-slate-500">
          Workspace
        </p>
      </div>

      <nav
        aria-label="Dashboard"
        className="min-h-0 flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {nav.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              !!pathname?.startsWith(`${item.href}/`));

          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex min-h-[44px] items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium transition-colors duration-150",
                isActive
                  ? "bg-rose-600 text-white"
                  : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
              )}
            >
              <Icon
                className="size-[18px] shrink-0"
                strokeWidth={isActive ? 2.2 : 1.8}
                aria-hidden
              />
              <span className="flex-1">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Mobile theme selector */}
      <div className="shrink-0 border-t border-white/[0.06] px-4 pb-3 pt-4 lg:hidden">
        <ThemeToggle variant="segmented" />
      </div>

      {/* Sidebar bottom actions */}
      <div className="shrink-0 border-t border-white/[0.06] px-4 pb-5 pt-3">
        <div className="space-y-1">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <Home className="size-[17px]" aria-hidden />
            Back to website
          </Link>

          <button
            type="button"
            onClick={logout}
            className="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/10 hover:text-rose-200"
          >
            <LogOut className="size-[17px]" aria-hidden />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <DashboardProfileContext.Provider value={dashboardProfile}>
      <div className="dashboard-shell-root flex overflow-hidden bg-[#f6f8fc] dark:bg-[#0b1220]">
        {/* Desktop sidebar */}
        {/* bg on the aside itself (like the gate branch): flex stretch gives
            it definite full shell height in every engine, unlike the inner
            h-full percentage chain. Inner div keeps its bg for the mobile
            drawer reuse, where its parent has a definite inset height. */}
        <aside
          className="hidden w-[270px] shrink-0 bg-[#111b2d] lg:block"
          aria-label="Dashboard sidebar"
        >
          {sidebar}
        </aside>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {dashboardHeader}

          <main
            ref={contentScrollRef}
            className="min-h-0 flex-1 overflow-y-auto"
          >
            <div
              key={pathname}
              className="mx-auto w-full max-w-[1440px] p-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200 sm:p-6 lg:p-8"
              data-dashboard-content
            >
              {children}
            </div>
          </main>
        </div>

        {/* Mobile sidebar */}
        {open && (
          <div
            className="fixed inset-0 z-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard menu"
          >
            <button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
              onClick={() => setOpen(false)}
            />

            <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] shadow-2xl shadow-black/30 motion-safe:animate-in motion-safe:slide-in-from-left motion-safe:duration-200">
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="absolute right-3 top-5 z-20 flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/10 text-white transition hover:bg-white/20"
              >
                <X className="size-4" aria-hidden />
              </button>

              {sidebar}
            </div>
          </div>
        )}
      </div>
    </DashboardProfileContext.Provider>
  );
}
