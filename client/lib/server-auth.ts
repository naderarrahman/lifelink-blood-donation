import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ObjectId, type Db, type Document, type Filter } from "mongodb";
import { getAuth, getAuthDb } from "@/lib/auth";
import type { AccountStatus, Role } from "@/lib/types";

export interface ServerAuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: AccountStatus;
}

interface MongoUserDoc extends Document {
  _id: string | ObjectId;
  id?: string;
  name?: unknown;
  email?: unknown;
  role?: unknown;
  status?: unknown;
}

function userIdCandidates(id: string): Filter<MongoUserDoc>[] {
  const oid = ObjectId.isValid(id) ? new ObjectId(id) : null;
  return oid ? [{ _id: id }, { _id: oid }, { id }] : [{ _id: id }, { id }];
}

async function findUserById(db: Db, id: string): Promise<MongoUserDoc | null> {
  const users = db.collection<MongoUserDoc>("user");
  for (const query of userIdCandidates(id)) {
    const user = await users.findOne(query);
    if (user) return user;
  }
  return null;
}

function normalizeRole(value: unknown): Role {
  if (value === "admin" || value === "volunteer" || value === "donor") return value;
  return "donor";
}

function normalizeStatus(value: unknown): AccountStatus {
  if (value === "blocked" || value === "active") return value;
  return "active";
}

/**
 * Discriminated result of a server auth lookup, so infrastructure failures
 * are never conflated with a genuinely absent session:
 * - `authenticated`: valid session backed by a live MongoDB user record.
 * - `unauthenticated`: no valid session (no cookie, expired, or revoked).
 * - `unavailable`: the session store / database could not be consulted
 *   (thrown lookup errors, or a valid session with no user record). Callers
 *   must fail closed — never render protected content in this state.
 * Blocked users remain authenticated and preserve existing dashboard/backend
 * status policies; `status` is returned for downstream checks.
 */
export type ServerAuthResult =
  | { status: "authenticated"; user: ServerAuthUser }
  | { status: "unauthenticated" }
  | { status: "unavailable" };

function logAuthUnavailable(where: string, error: unknown): void {
  // Log the error name only — never error contents, headers, or secrets.
  console.error(`[server-auth] ${where} unavailable:`, error instanceof Error ? error.name : "unknown error");
}

/**
 * Verifies the Better Auth session on the server and resolves the authoritative
 * role and account status directly from MongoDB (never trusting client state).
 * Memoized per request via React `cache()` so the layout and a section page
 * share a single lookup within one request (no cross-request caching).
 */
const resolveServerAuth = cache(async (): Promise<ServerAuthResult> => {
  let session: Awaited<ReturnType<ReturnType<typeof getAuth>["api"]["getSession"]>>;
  // headers() stays OUTSIDE the try: during static prerendering Next throws
  // its DynamicServerError from headers(), which must propagate so Next marks
  // the route dynamic instead of being misclassified as an auth outage.
  const reqHeaders = await headers();
  try {
    session = await getAuth().api.getSession({ headers: reqHeaders });
  } catch (e) {
    // Same guard for any DynamicServerError bubbling out of getSession.
    if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("DYNAMIC_SERVER_USAGE")) {
      throw e;
    }
    logAuthUnavailable("session lookup", e);
    return { status: "unavailable" };
  }
  const sessionUserId = session?.user?.id;
  if (!sessionUserId) return { status: "unauthenticated" };

  let raw: MongoUserDoc | null;
  try {
    raw = await findUserById(getAuthDb(), sessionUserId);
  } catch (e) {
    logAuthUnavailable("user lookup", e);
    return { status: "unavailable" };
  }
  if (!raw) {
    // A valid session whose user record is missing is an inconsistent store,
    // not proof of logout — fail closed as unavailable, never authenticate.
    console.error("[server-auth] user lookup unavailable: session user record not found");
    return { status: "unavailable" };
  }

  return {
    status: "authenticated",
    user: {
      id: String(raw._id ?? raw.id ?? sessionUserId),
      name: typeof raw.name === "string" ? raw.name : "",
      email: typeof raw.email === "string" ? raw.email : "",
      role: normalizeRole(raw.role),
      status: normalizeStatus(raw.status),
    },
  };
});

export async function getServerAuthResult(): Promise<ServerAuthResult> {
  return resolveServerAuth();
}

/**
 * Legacy nullable accessor. Returns the user when authenticated and `null`
 * only when genuinely unauthenticated; throws when auth is unavailable so
 * callers fail closed (error boundary) instead of mistaking an outage for
 * a logged-out visitor.
 */
export async function getServerAuth(): Promise<ServerAuthUser | null> {
  const result = await resolveServerAuth();
  if (result.status === "authenticated") return result.user;
  if (result.status === "unavailable") {
    throw new Error("Authentication is temporarily unavailable");
  }
  return null;
}

export function isSafeInternalPath(path: string | undefined): path is string {
  return !!path && path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\");
}

/**
 * Requires an authenticated server session backed by a live MongoDB user record.
 * Redirects genuinely unauthenticated visitors to `/login` (with optional safe
 * `?next=`) outside any try/catch block. When auth is unavailable (session
 * store/database failure) it throws instead of redirecting, so protected
 * content is never rendered and the route error boundary fails closed.
 */
export async function requireServerSession(nextPath?: string): Promise<ServerAuthUser> {
  const result = await resolveServerAuth();
  if (result.status === "unavailable") {
    throw new Error("Authentication is temporarily unavailable");
  }
  if (result.status === "unauthenticated") {
    redirect(isSafeInternalPath(nextPath) ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  }
  return result.user;
}

/**
 * Requires an authenticated user whose live database role is in `allowedRoles`.
 * Redirects unauthorized roles to `/dashboard` outside any try/catch block.
 * `nextPath` (the section being guarded) is preserved on the login redirect
 * so a successful sign-in returns the user to the intended section.
 */
export async function requireServerRole(
  allowedRoles: readonly Role[],
  nextPath?: string,
): Promise<ServerAuthUser> {
  const user = await requireServerSession(nextPath);
  if (!allowedRoles.includes(user.role)) redirect("/dashboard");
  return user;
}
