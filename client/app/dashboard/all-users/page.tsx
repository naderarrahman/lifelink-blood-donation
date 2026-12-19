"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {api, errMsg } from "@/lib/api";
import { useProfile } from "@/components/hooks";
import { Pagination } from "@/components/RequestTable";
import { ErrorBanner, Modal, RoleBadge, Spinner, UserStatusBadge } from "@/components/ui";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/lib/types";

type Pending = { user: Profile; action: "block" | "unblock" | "volunteer" | "admin" } | null;
export default function AllUsersPage() {
  const { profile, ready } = useProfile();
  const router = useRouter();
  const [users, setUsers] = useState<Profile[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [pending, setPending] = useState<Pending>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!profile) return;
    try {
      const q = new URLSearchParams({ page: String(page), limit: "10" });
      if (status) q.set("status", status);
      const d = await api.get<{ users: Profile[]; pagination: { pages: number } }>(`/api/admin/users?${q}`);
      setUsers(d.users); setPages(d.pagination.pages); setErr("");
    } catch (e) { setErr(errMsg(e, "Could not load users.")); } finally { setLoading(false); }
  }, [profile?.id, page, status]); // eslint-disable-line
  useEffect(() => { if (profile && profile.role === "admin") load(); else if (profile) router.replace("/dashboard"); }, [profile?.id]); // eslint-disable-line
  if (!ready || !profile) return <Spinner label="Loading…" />;
  if (profile.role !== "admin") return null;
  const confirm = async () => {
    if (!pending) return; setBusy(true); setErr("");
    const body = pending.action === "block" ? { status: "blocked" } : pending.action === "unblock" ? { status: "active" } : pending.action === "volunteer" ? { role: "volunteer" } : { role: "admin" };
    try { await api.patch(`/api/admin/users/${pending.user.id}`, body); setPending(null); load(); }
    catch (e) { setErr(errMsg(e, "Action failed.")); } finally { setBusy(false); }
  };
  const label = pending ? { block: "Block", unblock: "Unblock", volunteer: "Make volunteer", admin: "Make admin" }[pending.action] : "";
  return (
    <div>
      <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">All users</h1>
      <div className="mt-4 flex items-center gap-3">
        <label htmlFor="au-status" className="text-sm font-medium">Filter by status</label>
        <select id="au-status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="h-10 w-44 rounded-md border border-input bg-white px-3 text-sm">
          <option value="">All statuses</option><option value="active">Active</option><option value="blocked">Blocked</option>
        </select>
      </div>
      <div className="mt-4">
        {err ? <ErrorBanner message={err} /> : loading ? <Spinner label="Loading users…" /> : users.length === 0 ? <p className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">No users match this filter.</p> : (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead><tr className="bg-secondary text-xs font-semibold uppercase tracking-wide text-muted-foreground"><th className="px-4 py-3">User</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-border hover:bg-[#FAF8F5]">
                    <td className="px-4 py-3"><span className="flex items-center gap-3">{u.avatar || u.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={u.avatar ?? u.image} alt="" className="size-9 rounded-full object-cover" /> : <span className="flex size-9 items-center justify-center rounded-full bg-rose-50 font-bold text-[#881337]" aria-hidden>{u.name?.[0] ?? "U"}</span>}<span className="font-medium">{u.name}</span></span></td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                    <td className="px-4 py-3"><UserStatusBadge status={u.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {u.status === "active" ? <Button size="sm" variant="outline" onClick={() => setPending({ user: u, action: "block" })}>Block</Button> : <Button size="sm" variant="outline" onClick={() => setPending({ user: u, action: "unblock" })}>Unblock</Button>}
                        {u.role === "donor" ? <Button size="sm" variant="outline" onClick={() => setPending({ user: u, action: "volunteer" })}>Make Volunteer</Button> : null}
                        {u.role !== "admin" ? <Button size="sm" onClick={() => setPending({ user: u, action: "admin" })}>Make Admin</Button> : null}
                      </div>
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
        <p className="text-sm text-muted-foreground">{pending?.action === "block" ? "Block" : pending?.action === "unblock" ? "Unblock" : "Change role of"} <strong className="text-foreground">{pending?.user.name}</strong> ({pending?.user.email})?</p>
        <div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={() => setPending(null)}>Cancel</Button><Button onClick={confirm} disabled={busy}>{busy ? "Working…" : label}</Button></div>
      </Modal>
    </div>
  );
}
