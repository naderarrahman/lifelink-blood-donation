"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import type { Profile } from "@/lib/types";

interface SessionUserExtra { id?: string; image?: string | null; bloodGroup?: string; district?: string; upazila?: string; role?: string; status?: string }

/** Session-aware profile: derives the base profile during render (reload-safe), then enriches from the API. */
export function useProfile() {
  const { data: session, isPending } = useSession();
  const [enriched, setEnriched] = useState<Profile | null>(null);
  const user = session?.user as ({ id: string; name: string; email: string } & SessionUserExtra) | undefined;
  useEffect(() => {
    if (!user) return;
    let alive = true;
    api.get<Profile>("/api/users/me").then((p) => { if (alive && p?.id) setEnriched(p); }).catch(() => {});
    return () => { alive = false; };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const base: Profile | null = user ? {
    id: user.id, name: user.name ?? "", email: user.email ?? "",
    avatar: user.image ?? "", image: user.image ?? "",
    bloodGroup: user.bloodGroup ?? "", district: user.district ?? "", upazila: user.upazila ?? "",
    role: ((user.role as Profile["role"]) ?? "donor"), status: ((user.status as Profile["status"]) ?? "active"),
  } : null;
  const profile = enriched && base && enriched.id === base.id ? enriched : base;
  return { profile, ready: !isPending, session };
}

/** Guard for private pages: redirects only after the session has fully resolved. */
export function useRequireAuth() {
  const { profile, ready } = useProfile();
  const router = useRouter();
  useEffect(() => { if (ready && !profile) router.replace("/login"); }, [ready, profile, router]);
  return { profile, ready };
}
