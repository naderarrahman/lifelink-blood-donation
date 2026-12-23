"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  CheckCircle2,
  Filter,
  Shield,
  ShieldCheck,
  Users,
  UserRound,
} from "lucide-react";

import { api, errMsg } from "@/lib/api";
import { useDashboardProfile } from "@/components/hooks";
import { Pagination } from "@/components/RequestTable";
import {
  ErrorBanner,
  Modal,
  RoleBadge,
  Spinner,
  UserStatusBadge,
} from "@/components/ui";
import { DashboardLoadingFrame } from "@/components/DashboardLoadingFrame";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { Profile } from "@/lib/types";

type UserRole = "donor" | "volunteer" | "admin";
type Action = "block" | "unblock" | "role";

type Pending = {
  user: Profile;
  action: Action;
} | null;

export function AllUsersClient() {
  const { profile, ready, profileSettled } = useDashboardProfile();
  const router = useRouter();

  const [users, setUsers] = useState<Profile[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [status, setStatus] = useState("");
  const [err, setErr] = useState("");
  const [reloadNonce, setReloadNonce] = useState(0);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>("donor");
  const [actionErr, setActionErr] = useState("");
  const [busy, setBusy] = useState(false);

  const seqRef = useRef(0);

  const isAdmin = profile?.role === "admin";

  useEffect(() => {
    if (profileSettled && profile && !isAdmin) {
      router.replace("/dashboard");
    }
  }, [profile, profileSettled, isAdmin, router]);

  const fetchKey = `${profile?.id ?? ""}|${profile?.role ?? ""}|${profileSettled ? "settled" : "pending"}|${page}|${status}|${reloadNonce}`;
  const loading = loadedKey !== fetchKey;

  useEffect(() => {
    if (!profile || !profileSettled || !isAdmin) return;

    const seq = ++seqRef.current;
    const key = fetchKey;
    let alive = true;

    const query = new URLSearchParams({
      page: String(page),
      limit: "10",
    });

    if (status) query.set("status", status);

    api
      .get<{ users: Profile[]; pagination: { pages: number } }>(
        `/api/admin/users?${query}`
      )
      .then((data) => {
        if (!alive || seq !== seqRef.current) return;

        setUsers(data.users);
        setPages(data.pagination.pages);
        setErr("");
        setLoadedKey(key);

        const lastValid = Math.max(1, data.pagination.pages);

        if (page > lastValid) {
          setPage(lastValid);
        }
      })
      .catch((error) => {
        if (!alive || seq !== seqRef.current) return;

        setErr(errMsg(error, "Could not load users."));
        setLoadedKey(key);
      });

    return () => {
      alive = false;
    };
  }, [
    profile?.id,
    profile?.role,
    profileSettled,
    isAdmin,
    page,
    status,
    reloadNonce,
    fetchKey,
  ]);

  const reload = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  if (!ready || !profile || !profileSettled || !isAdmin) {
    return <DashboardLoadingFrame />;
  }

  if (loading && loadedKey === null) {
    return <DashboardLoadingFrame />;
  }

  const openAction = (user: Profile, action: Action) => {
    setActionErr("");
    setPending({ user, action });

    if (action === "role") {
      setSelectedRole(user.role as UserRole);
    }
  };

  const openRoleAction = (user: Profile, role: UserRole) => {
    setActionErr("");
    setSelectedRole(role);
    setPending({ user, action: "role" });
  };

  const confirm = async () => {
    if (!pending) return;

    setBusy(true);
    setActionErr("");

    const body =
      pending.action === "block"
        ? { status: "blocked" }
        : pending.action === "unblock"
          ? { status: "active" }
          : { role: selectedRole };

    const successMessage =
      pending.action === "block"
        ? `${pending.user.name} has been blocked.`
        : pending.action === "unblock"
          ? `${pending.user.name} has been unblocked.`
          : `${pending.user.name} is now ${selectedRole}.`;

    try {
      await api.patch(`/api/admin/users/${pending.user.id}`, body);

      setPending(null);
      toast.success(successMessage);
      reload();
    } catch (error) {
      const message = errMsg(error, "Action failed.");
      setActionErr(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const label =
    pending?.action === "block"
      ? "Block"
      : pending?.action === "unblock"
        ? "Unblock"
        : "Update Role";

  const renderAvatar = (user: Profile) => {
    if (user.avatar || user.image) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.avatar ?? user.image}
          alt=""
          className="size-10 shrink-0 rounded-full border border-slate-100 object-cover dark:border-slate-700"
        />
      );
    }

    return (
      <span
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-sm font-bold text-rose-600 dark:bg-rose-950/40 dark:text-rose-400"
        aria-hidden
      >
        {user.name?.[0]?.toUpperCase() ?? "U"}
      </span>
    );
  };

  // Fixed action columns keep every row perfectly aligned.
  const renderActions = (user: Profile) => {
    const isSelf = user.id === profile.id;

    if (isSelf) {
      return (
        <div className="grid w-fit grid-cols-[100px_132px_148px] items-center gap-2">
          <span className="col-span-3 inline-flex h-9 items-center gap-2 whitespace-nowrap text-xs font-medium text-slate-400">
            <ShieldCheck className="size-4" />
            Your account
          </span>
        </div>
      );
    }

    return (
      <div className="grid w-fit grid-cols-[100px_132px_148px] items-center gap-2">
        {user.status === "active" ? (
          <Button
            size="sm"
            variant="outline"
            className="h-9 w-full whitespace-nowrap rounded-xl border-rose-200 px-2 text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400"
            onClick={() => openAction(user, "block")}
          >
            <Ban className="mr-1.5 size-3.5 shrink-0" />
            Block
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="h-9 w-full whitespace-nowrap rounded-xl border-emerald-200 px-2 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900/60 dark:text-emerald-400"
            onClick={() => openAction(user, "unblock")}
          >
            <CheckCircle2 className="mr-1.5 size-3.5 shrink-0" />
            Unblock
          </Button>
        )}

        <Button
          size="sm"
          variant="outline"
          className="h-9 w-full whitespace-nowrap rounded-xl px-2"
          onClick={() => openAction(user, "role")}
        >
          <UserRound className="mr-1.5 size-3.5 shrink-0" />
          Change Role
        </Button>

        {user.role !== "admin" ? (
          <Button
            size="sm"
            className="h-9 w-full whitespace-nowrap rounded-xl bg-[#e50920] px-2 font-semibold text-white shadow-sm hover:bg-[#c9071b]"
            onClick={() => openRoleAction(user, "admin")}
          >
            <Shield className="mr-1.5 size-3.5 shrink-0" />
            Make Admin
          </Button>
        ) : (
          <span />
        )}
      </div>
    );
  };

  return (
    <div className="min-w-0 space-y-6 pb-8">
      {/* Page introduction */}
      <section className="relative isolate overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-white via-rose-50 to-[#fff0f2] p-6 dark:border-rose-900/40 dark:from-[#172438] dark:via-[#1b263b] dark:to-[#2a1b2b] sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-3 py-1.5 text-xs font-bold text-rose-600 dark:border-rose-900 dark:bg-slate-900/50 dark:text-rose-400">
              <Users className="size-3.5" />
              Administration
            </span>

            <h1 className="mt-4 font-heading text-2xl font-extrabold tracking-tight text-[#172033] dark:text-white sm:text-3xl">
              User Management
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600 dark:text-slate-300">
              Manage platform accounts, review user roles and control account
              access from one place.
            </p>
          </div>

          <div className="flex w-fit items-center gap-3 rounded-2xl border border-rose-100 bg-white/80 px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/40">
            <div className="flex size-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
              <Users className="size-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Access level
              </p>
              <p className="mt-0.5 text-sm font-bold text-[#172033] dark:text-white">
                Administrator
              </p>
            </div>
          </div>
        </div>

        <Users className="pointer-events-none absolute -bottom-12 -right-8 -z-0 size-56 rotate-12 text-rose-500/[0.06] sm:size-64" />
      </section>

      {/* Users table */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#172438]">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
              <Users className="size-5" />
            </div>

            <div className="min-w-0">
              <h2 className="font-heading text-lg font-bold text-[#172033] dark:text-white">
                Platform Users
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Review and manage registered accounts
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="au-status"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400"
            >
              <Filter className="size-3.5" />
              Filter status
            </label>

            <select
              id="au-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="h-10 min-w-36 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-[#172033] outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-100 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Spinner label="Loading users…" />
          </div>
        ) : err ? (
          <div className="p-5">
            <ErrorBanner message={err} />
          </div>
        ) : users.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
              <Users className="size-8" />
            </div>

            <h3 className="mt-4 font-heading text-base font-bold text-[#172033] dark:text-white">
              No users found
            </h3>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              No users match the selected status filter.
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[1050px] table-auto text-left text-sm">
              <thead>
                <tr className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
                  <th className="w-[19%] px-5 py-4">User</th>
                  <th className="w-[21%] px-5 py-4">Email address</th>
                  <th className="w-[12%] px-5 py-4">Role</th>
                  <th className="w-[14%] px-5 py-4">Account status</th>
                  <th className="px-5 py-4">Manage</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-t border-slate-100 transition-colors hover:bg-rose-50/30 dark:border-slate-700 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex min-w-0 items-center gap-3">
                        {renderAvatar(user)}

                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#172033] dark:text-white">
                            {user.name}
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            {user.id === profile.id ? "You" : "Platform member"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5">
                      <span className="block truncate text-xs text-slate-600 dark:text-slate-300">
                        {user.email}
                      </span>
                    </td>

                    <td className="px-5 py-3.5">
                      <RoleBadge role={user.role} />
                    </td>

                    <td className="px-5 py-3.5">
                      <UserStatusBadge status={user.status} />
                    </td>

                    <td className="px-5 py-3.5">
                      {renderActions(user)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !err && users.length > 0 && (
          <div className="border-t border-slate-100 px-4 py-4 dark:border-slate-700 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing page{" "}
                <span className="font-semibold text-[#172033] dark:text-white">
                  {page}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[#172033] dark:text-white">
                  {pages}
                </span>
              </p>

              <div className="min-w-0 overflow-x-auto">
                <Pagination page={page} pages={pages} onPage={setPage} />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Confirmation modal */}
      <Modal
        open={!!pending}
        title={
          pending?.action === "role"
            ? "Change user role"
            : `${label} user?`
        }
        onClose={() => {
          if (!busy) setPending(null);
        }}
      >
        {actionErr && (
          <div className="mb-4">
            <ErrorBanner message={actionErr} />
          </div>
        )}

        {pending?.action === "role" ? (
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Choose a new role for{" "}
              <strong className="text-[#172033] dark:text-white">
                {pending.user.name}
              </strong>
              .
            </p>

            <label
              htmlFor="new-user-role"
              className="mb-2 mt-5 block text-sm font-semibold text-[#172033] dark:text-white"
            >
              New role
            </label>

            <select
              id="new-user-role"
              value={selectedRole}
              onChange={(event) =>
                setSelectedRole(event.target.value as UserRole)
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#172033] outline-none focus:border-rose-300 focus:ring-2 focus:ring-rose-100 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
            >
              <option value="donor">Donor</option>
              <option value="volunteer">Volunteer</option>
              <option value="admin">Admin</option>
            </select>

            {selectedRole === pending.user.role && (
              <p className="mt-2 text-xs text-amber-600">
                This user already has this role. Select a different role.
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
            {pending?.action === "block" ? "Block" : "Unblock"}{" "}
            <strong className="text-[#172033] dark:text-white">
              {pending?.user.name}
            </strong>{" "}
            ({pending?.user.email})?
          </p>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => setPending(null)}
            disabled={busy}
          >
            Cancel
          </Button>

          <Button
            onClick={confirm}
            disabled={
              busy ||
              (pending?.action === "role" &&
                selectedRole === pending.user.role)
            }
          >
            {busy ? "Working…" : label}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
