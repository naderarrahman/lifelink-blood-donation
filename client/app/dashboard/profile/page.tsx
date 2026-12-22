"use client";
import { useState } from "react";
import { Lock, Pencil } from "lucide-react";
import {api, uploadAvatar, errMsg } from "@/lib/api";
import { useDashboardProfile } from "@/components/hooks";
import { BLOOD_GROUPS } from "@/lib/types";
import { LocationSelects } from "@/components/LocationSelects";
import { ErrorBanner, Field, RoleBadge, SuccessBanner, UserStatusBadge, inputCls, readOnlyCls } from "@/components/ui";
import { DashboardLoadingFrame } from "@/components/DashboardLoadingFrame";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const { profile, ready } = useDashboardProfile();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [f, setF] = useState({ name: "", bloodGroup: "", district: "", upazila: "" });
  const [file, setFile] = useState<File | null>(null);
  const [prevProfileId, setPrevProfileId] = useState<string | undefined>(undefined);
  if (profile && profile.id !== prevProfileId) {
    setPrevProfileId(profile.id);
    setF({ name: profile.name, bloodGroup: profile.bloodGroup ?? "", district: profile.district ?? "", upazila: profile.upazila ?? "" });
  }
  if (!ready || !profile) return <DashboardLoadingFrame label="Loading profile…" />;
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(""); setOk("");
    try {
      let avatar: string | undefined;
      if (file) avatar = await uploadAvatar(file);
      await api.patch("/api/users/me/profile", { name: f.name, bloodGroup: f.bloodGroup || undefined, district: f.district || undefined, upazila: f.upazila || undefined, ...(avatar ? { avatar } : {}) });
      setOk("Profile updated."); setEditing(false); setFile(null);
      toast.success(avatar ? "Profile and avatar updated." : "Profile updated.");
      setTimeout(() => window.location.reload(), 650);
    } catch (ex) {
      const msg = errMsg(ex, "Could not save profile.");
      setErr(msg);
      toast.error(msg);
    } finally { setBusy(false); }
  };
  const dis = !editing;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex flex-wrap items-center justify-end gap-3">
        {!editing ? <Button variant="outline" onClick={() => setEditing(true)}><Pencil className="size-4" aria-hidden /> Edit</Button> : null}
      </div>
      <div className="mt-6 rounded-xl border border-border bg-card p-6">
        <div className="mb-6 flex items-center gap-4">
          {profile.avatar || profile.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={profile.avatar ?? profile.image} alt="Profile avatar" className="size-20 rounded-full object-cover" /> : <span className="flex size-20 items-center justify-center rounded-full bg-accent font-heading text-3xl font-extrabold text-accent-foreground" aria-hidden>{profile.name?.[0] ?? "U"}</span>}
          <div><p className="flex flex-wrap gap-1.5"><RoleBadge role={profile.role} /><UserStatusBadge status={profile.status} /></p><p className="mt-1 text-sm text-muted-foreground">{profile.email}</p></div>
        </div>
        {err ? <div className="mb-4"><ErrorBanner message={err} /></div> : null}
        {ok ? <div className="mb-4"><SuccessBanner message={ok} /></div> : null}
        <form onSubmit={save} className="space-y-4">
          <Field label="Name" htmlFor="pf-name"><input id="pf-name" disabled={dis} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={cn(inputCls, dis && readOnlyCls)} /></Field>
          <Field label="Email" htmlFor="pf-email" hint="Email cannot be changed."><span className="relative block"><input id="pf-email" readOnly disabled value={profile.email} className={cn(inputCls, readOnlyCls, "pr-10")} /><Lock className="absolute right-3 top-2.5 size-4 text-muted-foreground" aria-hidden /></span></Field>
          <Field label="Avatar" htmlFor="pf-avatar" hint={editing ? "Choose a new image to replace your avatar (via ImgBB)." : "Click Edit to change your avatar."}>
            <input id="pf-avatar" type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={dis} onChange={(e) => setFile(e.target.files?.[0] ?? null)} className={cn(inputCls, dis && readOnlyCls)} />
          </Field>
          <Field label="Blood group" htmlFor="pf-blood">
            <select id="pf-blood" disabled={dis} value={f.bloodGroup} onChange={(e) => setF({ ...f, bloodGroup: e.target.value })} className={cn(inputCls, dis && readOnlyCls)}>
              <option value="">Select</option>{BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </Field>
          <fieldset disabled={dis}>
            <legend className="sr-only">District and upazila</legend>
            <LocationSelects district={f.district} upazila={f.upazila} idPrefix="pf" onDistrict={(v) => setF({ ...f, district: v })} onUpazila={(v) => setF({ ...f, upazila: v })} />
          </fieldset>
          {editing ? (
            <div className="flex gap-2">
              <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
              <Button type="button" variant="outline" onClick={() => { setEditing(false); setFile(null); setF({ name: profile.name, bloodGroup: profile.bloodGroup ?? "", district: profile.district ?? "", upazila: profile.upazila ?? "" }); }}>Cancel</Button>
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
}
