"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Droplet, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { toast } from "@/components/ui/toast";

export function BrandMark() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="LifeLink home">
      <span className="flex size-9 items-center justify-center rounded-lg bg-[#881337] text-white">
        <Droplet className="size-5" aria-hidden />
      </span>
      <span className="font-heading text-xl font-extrabold tracking-tight text-[#881337] dark:text-rose-300">
        Life<span className="text-foreground">Link</span>
      </span>
    </Link>
  );
}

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

  // Hide Navbar on dashboard and all nested dashboard routes.
  const isDashboardRoute =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  // Close account dropdown when clicking or touching outside.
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

  const logout = async () => {
    setDropOpen(false);
    setMenuOpen(false);

    try {
      await signOut();
      toast.success("You have been logged out.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  };

  const links = (
    <>
      <Link
        href="/donation-requests"
        className="text-sm font-medium text-foreground hover:text-[#881337] dark:hover:text-rose-300"
      >
        Donation Requests
      </Link>

      <Link
        href="/search-donors"
        className="text-sm font-medium text-foreground hover:text-[#881337] dark:hover:text-rose-300"
      >
        Search Donors
      </Link>

      {user ? (
        <Link
          href="/funding"
          className="text-sm font-medium text-foreground hover:text-[#881337] dark:hover:text-rose-300"
        >
          Funding
        </Link>
      ) : null}
    </>
  );

  if (isDashboardRoute) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Main"
      >
        <BrandMark />

        <div className="hidden items-center gap-6 md:flex">
          {links}
          <ThemeToggle variant="compact" />

          {isPending ? null : !user ? (
            <span className="flex items-center gap-2">
              <Link href="/register">
                <Button variant="outline">Register</Button>
              </Link>

              <Link href="/login">
                <Button>Login</Button>
              </Link>
            </span>
          ) : (
            <div ref={dropRef} className="relative">
              <button
                onClick={() => setDropOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={dropOpen}
                aria-label="Account menu"
                className="flex size-10 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary font-bold text-[#881337] focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  user.name?.[0] ?? "U"
                )}
              </button>

              {dropOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-card p-2 shadow-lg"
                >
                  <p className="px-2 py-1 text-sm font-semibold text-foreground">
                    {user.name}
                  </p>

                  <p className="px-2 pb-1 text-xs text-muted-foreground">
                    {user.email}
                  </p>

                  <Link
                    role="menuitem"
                    href="/dashboard"
                    onClick={() => setDropOpen(false)}
                    className="flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-secondary"
                  >
                    <LayoutDashboard className="size-4" aria-hidden />
                    Dashboard
                  </Link>

                  <button
                    role="menuitem"
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-secondary"
                  >
                    <LogOut className="size-4" aria-hidden />
                    Logout
                  </button>
                </div>
              ) : null}
            </div>
          )}
        </div>

        <button
          className="rounded-md p-2 md:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {menuOpen ? (
            <X className="size-6" aria-hidden />
          ) : (
            <Menu className="size-6" aria-hidden />
          )}
        </button>
      </nav>

      {menuOpen ? (
        <div className="border-t border-border bg-card px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {links}
            <ThemeToggle variant="segmented" />

            {isPending ? null : !user ? (
              <span className="flex gap-2">
                <Link href="/login" onClick={() => setMenuOpen(false)}>
                  <Button>Login</Button>
                </Link>

                <Link href="/register" onClick={() => setMenuOpen(false)}>
                  <Button variant="outline">Register</Button>
                </Link>
              </span>
            ) : (
              <span className="flex gap-2">
                <Link href="/dashboard" onClick={() => setMenuOpen(false)}>
                  <Button>Dashboard</Button>
                </Link>

                <Button variant="outline" onClick={logout}>
                  Logout
                </Button>
              </span>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}