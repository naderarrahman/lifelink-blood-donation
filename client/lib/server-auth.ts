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
 * Verifies the Better Auth session on the server and resolves the authoritative
 * role and account status directly from MongoDB (never trusting client state).
 * Blocked users remain authenticated and preserve existing dashboard/backend
 * status policies; `status` is returned for downstream checks.
 */
export async function getServerAuth(): Promise<ServerAuthUser | null> {
  const reqHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: reqHeaders }).catch(() => null);
  const sessionUserId = session?.user?.id;
  if (!sessionUserId) return null;

  const raw = await findUserById(getAuthDb(), sessionUserId).catch(() => null);
  if (!raw) return null;

  return {
    id: String(raw._id ?? raw.id ?? sessionUserId),
    name: typeof raw.name === "string" ? raw.name : "",
    email: typeof raw.email === "string" ? raw.email : "",
    role: normalizeRole(raw.role),
    status: normalizeStatus(raw.status),
  };
}

function isSafeInternalPath(path: string | undefined): path is string {
  return !!path && path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\");
}

/**
 * Requires an authenticated server session backed by a live MongoDB user record.
 * Redirects unauthenticated visitors to `/login` (with optional safe `?next=`)
 * outside any try/catch block.
 */
export async function requireServerSession(nextPath?: string): Promise<ServerAuthUser> {
  const user = await getServerAuth();
  if (!user) {
    redirect(isSafeInternalPath(nextPath) ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  }
  return user;
}

/**
 * Requires an authenticated user whose live database role is in `allowedRoles`.
 * Redirects unauthorized roles to `/dashboard` outside any try/catch block.
 */
export async function requireServerRole(allowedRoles: readonly Role[]): Promise<ServerAuthUser> {
  const user = await requireServerSession();
  if (!allowedRoles.includes(user.role)) redirect("/dashboard");
  return user;
}
