
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Droplet,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { signOut, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function BrandMark() {
  return (
    <Link
      href="/"
      aria-label="LifeLink home"
      className="group flex shrink-0 items-center gap-2.5"
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-[#E50920] text-white shadow-lg shadow-red-950/20 transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105">
        <Droplet className="size-5 fill-white" strokeWidth={2.5} />
      </span>

      <span className="font-heading text-[1.4rem] font-extrabold tracking-tight text-white">
        Life<span className="text-[#E50920]">Link</span>
      </span>
    </Link>
  );
}

const navigationLinks = [
  {
    label: "Donation Requests",
    href: "/donation-requests",
  },
  {
    label: "Find Donors",
    href: "/search-donors",
  },
];

export function Navbar() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const user = session?.user as
    | { name: string; email: string; image?: string | null }
    | undefined;

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);

  const dropRef = useRef<HTMLDivElement>(null);

  const isDashboardRoute =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  // Close account dropdown when clicking outside.
  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      if (
        dropRef.current &&
        !dropRef.current.contains(event.target as Node)
      ) {
        setDropOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, []);

  // Close mobile navigation when pressing Escape.
  useEffect(() => {
    if (!menuOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const closeMenus = () => {
    setMenuOpen(false);
    setDropOpen(false);
  };

  const logout = async () => {
    closeMenus();

    try {
      await signOut();
      toast.success("You have been logged out.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  };

  if (isDashboardRoute) return null;

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4 lg:px-8">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between rounded-2xl border border-white/10 bg-[#172033] px-4 shadow-[0_12px_40px_rgba(23,32,51,0.16)] sm:px-6"
      >
        <BrandMark />

        {/* Desktop navigation */}
        <div className="hidden items-center gap-7 lg:flex">
          {navigationLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "relative py-2 text-[13px] font-semibold transition-colors duration-200",
                isActive(link.href)
                  ? "text-white"
                  : "text-slate-300 hover:text-white",
              )}
            >
              {link.label}

              {isActive(link.href) && (
                <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#E50920]" />
              )}
            </Link>
          ))}

          {user && (
            <Link
              href="/funding"
              aria-current={isActive("/funding") ? "page" : undefined}
              className={cn(
                "py-2 text-[13px] font-semibold transition-colors",
                isActive("/funding")
                  ? "text-white"
                  : "text-slate-300 hover:text-white",
              )}
            >
              Funding
            </Link>
          )}
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle variant="compact" />

          {isPending ? null : !user ? (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button
                  variant="ghost"
                  className="h-10 rounded-xl px-4 text-sm font-semibold text-white hover:bg-white/10 hover:text-white"
                >
                  Login
                </Button>
              </Link>

              <Link href="/register">
                <Button className="h-10 rounded-xl bg-[#E50920] px-5 text-sm font-bold text-white shadow-lg shadow-red-950/20 transition-all hover:bg-[#c9001b] hover:shadow-red-900/30">
                  Become a Donor
                  <ArrowUpRight className="ml-1 size-4" />
                </Button>
              </Link>
            </div>
          ) : (
            <div ref={dropRef} className="relative">
              <button
                type="button"
                onClick={() => setDropOpen((value) => !value)}
                aria-haspopup="menu"
                aria-expanded={dropOpen}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-3 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50920]"
              >
                <span className="flex size-9 items-center justify-center overflow-hidden rounded-lg bg-[#E50920] text-sm font-bold text-white">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    user.name?.[0]?.toUpperCase() ?? "U"
                  )}
                </span>

                <span className="max-w-28 truncate text-sm font-semibold text-white">
                  {user.name}
                </span>

                <ChevronDown
                  className={cn(
                    "size-4 text-slate-400 transition-transform",
                    dropOpen && "rotate-180",
                  )}
                />
              </button>

              {dropOpen && (
                <div
                  role="menu"
                  aria-label="Account options"
                  className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border border-border bg-card p-2 text-card-foreground shadow-2xl"
                >
                  <div className="border-b border-border px-3 py-3">
                    <p className="truncate text-sm font-bold">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    role="menuitem"
                    href="/dashboard"
                    prefetch={false}
                    onClick={closeMenus}
                    className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
                  >
                    <LayoutDashboard className="size-4 text-[#E50920]" />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <LogOut className="size-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle variant="compact" />

          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="flex size-10 items-center justify-center rounded-xl border border-white/10 text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50920]"
          >
            {menuOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="mx-auto mt-2 max-w-7xl overflow-hidden rounded-2xl border border-white/10 bg-[#172033] p-4 shadow-2xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navigationLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                onClick={closeMenus}
                className={cn(
                  "rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                  isActive(link.href)
                    ? "bg-white/10 text-white"
                    : "text-slate-300 hover:bg-white/5 hover:text-white",
                )}
              >
                {link.label}
              </Link>
            ))}

            {user && (
              <Link
                href="/funding"
                onClick={closeMenus}
                className={cn(
                  "rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                  isActive("/funding")
                    ? "bg-white/10 text-white"
                    : "text-slate-300 hover:bg-white/5 hover:text-white",
                )}
              >
                Funding
              </Link>
            )}
          </div>

          <div className="my-4 border-t border-white/10" />

          <div className="flex flex-col gap-3">
            <p className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Appearance
            </p>

            <ThemeToggle variant="segmented" />

            {isPending ? null : !user ? (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link href="/login" onClick={closeMenus}>
                  <Button
                    variant="outline"
                    className="h-11 w-full rounded-xl border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
                  >
                    Login
                  </Button>
                </Link>

                <Link href="/register" onClick={closeMenus}>
                  <Button className="h-11 w-full rounded-xl bg-[#E50920] font-bold text-white hover:bg-[#c9001b]">
                    Register
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
                  <span className="flex size-10 items-center justify-center overflow-hidden rounded-xl bg-[#E50920] font-bold text-white">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.image}
                        alt=""
                        className="size-full object-cover"
                      />
                    ) : (
                      user.name?.[0]?.toUpperCase() ?? "U"
                    )}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link href="/dashboard" prefetch={false} onClick={closeMenus}>
                  <Button className="h-11 w-full rounded-xl bg-white/10 font-semibold text-white hover:bg-white/15">
                    <LayoutDashboard className="mr-2 size-4" />
                    Dashboard
                  </Button>
                </Link>

                <Button
                  variant="outline"
                  onClick={logout}
                  className="h-11 w-full rounded-xl border-red-500/30 bg-transparent text-red-300 hover:bg-red-500/10 hover:text-red-200"
                >
                  <LogOut className="mr-2 size-4" />
                  Logout
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
