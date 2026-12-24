"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import type { Profile } from "@/lib/types";

interface SessionUserExtra { id?: string; image?: string | null; bloodGroup?: string; district?: string; upazila?: string; role?: string; status?: string }

// In-flight dedupe only (no result caching): shell + page mount together on
// entry and would otherwise fire concurrent duplicate requests. The slot is
// cleared on settle, so each later navigation still refetches fresh profile
// data — role/status freshness and fail-closed semantics are unchanged.
let inflightProfile: Promise<Profile> | null = null;
function fetchMyProfile(): Promise<Profile> {
  if (!inflightProfile) {
    inflightProfile = api.get<Profile>("/api/users/me").finally(() => { inflightProfile = null; });
  }
  return inflightProfile;
}

/** Session-aware profile: derives the base profile during render (reload-safe), then enriches from the API. */
export function useProfile() {
  const { data: session, isPending, error: sessionError, refetch } = useSession();
  const [enriched, setEnriched] = useState<Profile | null>(null);
  // A failed session fetch (e.g. a cold-start 500 from /get-session) yields
  // `data: null, isPending: false` even for a valid cookie. Retry exactly
  // once per distinct error before any caller may treat the session as
  // absent; `ready` below stays false until that retry has settled.
  const sessionRetryKeyRef = useRef<string | null>(null);
  const [settledRetryKey, setSettledRetryKey] = useState<string | null>(null);
  useEffect(() => {
    if (session) {
      sessionRetryKeyRef.current = null;
      return;
    }
    if (isPending || !sessionError) return;
    const key = `${sessionError.status ?? ""}:${(sessionError as { message?: string }).message ?? ""}`;
    if (sessionRetryKeyRef.current === key) return;
    sessionRetryKeyRef.current = key;
    let alive = true;
    Promise.resolve(refetch())
      .catch(() => {})
      .finally(() => { if (alive) setSettledRetryKey(key); });
    return () => { alive = false; };
  }, [session, isPending, sessionError, refetch]);
  // True once the authoritative /api/users/me enrichment has settled (success or failure).
  // Role-gated actions must wait for this so a session-derived default role never flashes
  // unauthorized actions (e.g. Donate/Create) to a volunteer before enrichment resolves.
  const [settledForId, setSettledForId] = useState<string | null>(null);
  const user = session?.user as ({ id: string; name: string; email: string } & SessionUserExtra) | undefined;
  useEffect(() => {
    if (!user) return;
    const uid = user.id;
    let alive = true;
    fetchMyProfile()
      .then((p) => { if (alive && p?.id) setEnriched(p); })
      .catch(() => {})
      .finally(() => { if (alive) setSettledForId(uid); });
    return () => { alive = false; };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const base: Profile | null = user ? {
    id: user.id, name: user.name ?? "", email: user.email ?? "",
    avatar: user.image ?? "", image: user.image ?? "",
    bloodGroup: user.bloodGroup ?? "", district: user.district ?? "", upazila: user.upazila ?? "",
    role: ((user.role as Profile["role"]) ?? "donor"), status: ((user.status as Profile["status"]) ?? "active"),
  } : null;
  const profile = enriched && base && enriched.id === base.id ? enriched : base;
  // Settled = initial fetch finished AND (no error, a session is present, or
  // the single retry after an error has completed). Callers may redirect to
  // /login on `ready && !profile` only in the genuinely-absent case; while a
  // transient error is being retried `ready` remains false (fail-closed
  // loading state, protected content stays unmounted).
  const sessionErrorKey = sessionError
    ? `${sessionError.status ?? ""}:${(sessionError as { message?: string }).message ?? ""}`
    : null;
  const ready =
    !isPending &&
    (!sessionError || !!session || (sessionErrorKey !== null && settledRetryKey === sessionErrorKey));
  return { profile, ready, profileSettled: !!base && settledForId === base.id, session, sessionError };
}

/**
 * Dashboard-scoped settled profile, owned solely by DashboardShell.
 * DashboardShell populates it only in its post-gate branch, so consumers
 * never see an unsettled or previous-account profile: on logout/account
 * switch the gate unmounts the provider (and its consumers) first.
 */
export interface DashboardProfileValue {
  profile: Profile | null;
  ready: boolean;
  profileSettled: boolean;
}
export const DashboardProfileContext = createContext<DashboardProfileValue | null>(null);

/** Dashboard pages only: read the shell's authoritative profile (no refetch). */
export function useDashboardProfile(): DashboardProfileValue {
  const value = useContext(DashboardProfileContext);
  if (!value) {
    throw new Error("useDashboardProfile must be used within DashboardShell (DashboardProfileContext.Provider is missing)");
  }
  return value;
}

/** Internal path safe to use as a post-login destination (no protocol-relative/backslash tricks). */
export function isSafeInternalPath(p: string | null | undefined): p is string {
  return !!p && p.startsWith("/") && !p.startsWith("//") && !p.startsWith("/\\");
}
/** Login URL that preserves the intended destination for post-login redirect (PUB-08). */
export function loginHref(pathname: string | null): string {
  return isSafeInternalPath(pathname) ? `/login?next=${encodeURIComponent(pathname)}` : "/login";
}
/** Validated `?next=` target for login/register success redirects. */
export function safeNextPath(next: string | null): string {
  return isSafeInternalPath(next) ? next : "/dashboard";
}

/** Guard for private pages: redirects only after the session has fully resolved (including the one retry on transient session errors in useProfile). */
export function useRequireAuth() {
  const { profile, ready, profileSettled } = useProfile();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => { if (ready && !profile) router.replace(loginHref(pathname)); }, [ready, profile, router, pathname]);
  return { profile, ready, profileSettled };
}
