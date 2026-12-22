import type { Profile } from "@/lib/types";

/**
 * Centralized route -> header metadata for the persistent dashboard header.
 * Order matters: specific/nested entries precede prefix entries, and the
 * exact dashboard home entry comes last. Title/subtitle may be functions
 * of the authenticated profile (dashboard home greeting, role subtitle).
 */
export interface DashboardRouteMetaEntry {
  href: string;
  exact?: boolean;
  endsWith?: string;
  title: string | ((profile: Profile) => string);
  subtitle: string | ((profile: Profile) => string);
}

export const BLOCKED_HEADER_SUFFIX =
  "Account blocked — creating and claiming donations is disabled.";

export const dashboardRouteMeta: DashboardRouteMetaEntry[] = [
  {
    href: "/dashboard/my-donation-requests",
    endsWith: "/edit",
    title: "Edit Donation Request",
    subtitle: "Update the details for this donation request.",
  },
  {
    href: "/dashboard/all-users",
    title: "Manage Users",
    subtitle: "View accounts and manage roles and account statuses.",
  },
  {
    href: "/dashboard/all-blood-donation-request",
    title: "Blood Donation Requests",
    subtitle: "Review and manage every donation request across LifeLink.",
  },
  {
    href: "/dashboard/create-donation-request",
    title: "Create a Donation Request",
    subtitle: "Share the details so donors can respond quickly.",
  },
  {
    href: "/dashboard/my-donation-requests",
    title: "My Donation Requests",
    subtitle: "Track and manage the requests you have created.",
  },
  {
    href: "/dashboard/profile",
    title: "Your Profile",
    subtitle: "Manage your personal information and preferences.",
  },
  // Funding is a public route outside the dashboard shell; the entry is
  // kept so this map covers every sidebar destination.
  {
    href: "/funding",
    exact: true,
    title: "Support LifeLink",
    subtitle: "Contribute to blood donation efforts across Bangladesh.",
  },
  {
    href: "/dashboard",
    exact: true,
    title: (profile) => `Welcome back, ${profile.name}`,
    subtitle: (profile) => `${profile.role} dashboard`,
  },
];

const FALLBACK_HEADER = { title: "Dashboard", subtitle: "Your LifeLink account overview." };

export function resolveDashboardHeader(
  pathname: string,
  profile: Profile | null,
): { title: string; subtitle: string } {
  const entry = dashboardRouteMeta.find((e) =>
    e.endsWith
      ? pathname.startsWith(`${e.href}/`) && pathname.endsWith(e.endsWith)
      : e.exact
        ? pathname === e.href
        : pathname === e.href || pathname.startsWith(`${e.href}/`),
  );
  if (!entry) return FALLBACK_HEADER;
  const title =
    typeof entry.title === "function"
      ? profile
        ? entry.title(profile)
        : FALLBACK_HEADER.title
      : entry.title;
  let subtitle =
    typeof entry.subtitle === "function"
      ? profile
        ? entry.subtitle(profile)
        : FALLBACK_HEADER.subtitle
      : entry.subtitle;
  if (profile?.status === "blocked") {
    subtitle = `${subtitle} · ${BLOCKED_HEADER_SUFFIX}`;
  }
  return { title, subtitle };
}
