"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, errMsg } from "@/lib/api";
import { useDashboardProfile } from "@/components/hooks";
import { Pagination } from "@/components/RequestTable";
import { ErrorBanner, Modal, RoleBadge, Spinner, UserStatusBadge } from "@/components/ui";
import { DashboardLoadingFrame } from "@/components/DashboardLoadingFrame";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { Profile } from "@/lib/types";

type Pending = { user: Profile; action: "block" | "unblock" | "volunteer" | "admin" } | null;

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
  const [actionErr, setActionErr] = useState("");
  const [busy, setBusy] = useState(false);
  const seqRef = useRef(0);
  const isAdmin = profile?.role === "admin";
  // Redirect only after the authoritative profile settles — never on a still-defaulting session role.
  useEffect(() => {
    if (profileSettled && profile && !isAdmin) router.replace("/dashboard");
  }, [profile, profileSettled, isAdmin, router]);
  // Single fetch path (F07 pattern): loading is derived (loadedKey != current fetch key), so
  // filter/page changes refetch with a spinner; the sequence guard drops out-of-order responses.
  const fetchKey = `${profile?.id ?? ""}|${profile?.role ?? ""}|${profileSettled ? "settled" : "pending"}|${page}|${status}|${reloadNonce}`;
  const loading = loadedKey !== fetchKey;
  useEffect(() => {
    if (!profile || !profileSettled || !isAdmin) return;
    const seq = ++seqRef.current;
    const key = fetchKey;
    let alive = true;
    const q = new URLSearchParams({ page: String(page), limit: "10" });
    if (status) q.set("status", status);
    api.get<{ users: Profile[]; pagination: { pages: number } }>(`/api/admin/users?${q}`)
      .then((d) => {
        if (!alive || seq !== seqRef.current) return;
        setUsers(d.users); setPages(d.pagination.pages); setErr(""); setLoadedKey(key);
        // Clamp if the available page count shrank (e.g. last row left this filter).
        const lastValid = Math.max(1, d.pagination.pages);
        if (page > lastValid) setPage(lastValid);
      })
      .catch((e) => {
        if (!alive || seq !== seqRef.current) return;
        setErr(errMsg(e, "Could not load users.")); setLoadedKey(key);
      });
    return () => { alive = false; };
  }, [profile?.id, profile?.role, profileSettled, page, status, reloadNonce, fetchKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // Management actions reload by bumping the nonce (clamp re-applies on the fresh fetch).
  const reload = useCallback(() => setReloadNonce((n) => n + 1), []);
  if (!ready || !profile || !profileSettled) return <DashboardLoadingFrame />;
  if (!isAdmin) return <DashboardLoadingFrame />;
  // Initial data load: one centered frame. Later filter/pagination
  // refetches keep the heading/controls (reserved region below).
  if (loading && loadedKey === null) return <DashboardLoadingFrame />;
  const openAction = (p: Exclude<Pending, null>) => { setActionErr(""); setPending(p); };
  const confirm = async () => {
    if (!pending) return; setBusy(true); setActionErr("");
    const body = pending.action === "block" ? { status: "blocked" } : pending.action === "unblock" ? { status: "active" } : pending.action === "volunteer" ? { role: "volunteer" } : { role: "admin" };
    const successMsg = {
      block: `${pending.user.name} has been blocked.`,
      unblock: `${pending.user.name} has been unblocked.`,
      volunteer: `${pending.user.name} is now a volunteer.`,
      admin: `${pending.user.name} is now an admin.`,
    }[pending.action];
    try {
      await api.patch(`/api/admin/users/${pending.user.id}`, body);
      setPending(null);
      toast.success(successMsg);
      reload();
    } catch (e) {
      const msg = errMsg(e, "Action failed.");
      setActionErr(msg);
      toast.error(msg);
    } finally { setBusy(false); }
  };
  const label = pending ? { block: "Block", unblock: "Unblock", volunteer: "Make volunteer", admin: "Make admin" }[pending.action] : "";
  return (
    <div>
      <div className="flex items-center gap-3">
        <label htmlFor="au-status" className="text-sm font-medium">Filter by status</label>
        <select id="au-status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="h-10 w-44 rounded-md border border-input bg-card px-3 text-sm text-foreground">
          <option value="">All statuses</option><option value="active">Active</option><option value="blocked">Blocked</option>
        </select>
      </div>
      <div className="mt-4">
        {loading ? <div className="flex min-h-64 items-center justify-center"><Spinner label="Loading users…" /></div> : err ? <ErrorBanner message={err} /> : users.length === 0 ? <p className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">No users match this filter.</p> : (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead><tr className="bg-secondary text-xs font-semibold uppercase tracking-wide text-muted-foreground"><th className="px-4 py-3">User</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-border hover:bg-muted/50">
                    <td className="px-4 py-3"><span className="flex items-center gap-3">{u.avatar || u.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={u.avatar ?? u.image} alt="" className="size-9 rounded-full object-cover" /> : <span className="flex size-9 items-center justify-center rounded-full bg-accent font-bold text-accent-foreground" aria-hidden>{u.name?.[0] ?? "U"}</span>}<span className="font-medium">{u.name}</span></span></td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                    <td className="px-4 py-3"><UserStatusBadge status={u.status} /></td>
                    <td className="px-4 py-3">
                      {/* Self-actions hidden (G4): backend self-guards remain the enforcement; UI avoids dead-end errors. */}
                      {u.id === profile.id ? <span className="text-muted-foreground">—</span> : (
                      <div className="flex flex-wrap gap-1.5">
                        {u.status === "active" ? <Button size="sm" variant="outline" onClick={() => openAction({ user: u, action: "block" })}>Block</Button> : <Button size="sm" variant="outline" onClick={() => openAction({ user: u, action: "unblock" })}>Unblock</Button>}
                        {u.role === "donor" ? <Button size="sm" variant="outline" onClick={() => openAction({ user: u, action: "volunteer" })}>Make Volunteer</Button> : null}
                        {u.role !== "admin" ? <Button size="sm" onClick={() => openAction({ user: u, action: "admin" })}>Make Admin</Button> : null}
                      </div>)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading ? <Pagination page={page} pages={pages} onPage={setPage} /> : null}
      </div>
      <Modal open={!!pending} title={`${label} user?`} onClose={() => setPending(null)}>
        {actionErr ? <div className="mb-4"><ErrorBanner message={actionErr} /></div> : null}
        <p className="text-sm text-muted-foreground">{pending?.action === "block" ? "Block" : pending?.action === "unblock" ? "Unblock" : "Change role of"} <strong className="text-foreground">{pending?.user.name}</strong> ({pending?.user.email})?</p>
        <div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={() => setPending(null)}>Cancel</Button><Button onClick={confirm} disabled={busy}>{busy ? "Working…" : label}</Button></div>
      </Modal>
    </div>
  );
}
