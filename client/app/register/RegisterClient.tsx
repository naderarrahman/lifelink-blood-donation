"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signUp } from "@/lib/auth-client";
import { isSafeInternalPath, safeNextPath } from "@/components/hooks";
import { api, uploadAvatar, errMsg } from "@/lib/api";
import { BLOOD_GROUPS } from "@/lib/types";
import { LocationSelects } from "@/components/LocationSelects";
import { ErrorBanner, Field, inputCls } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", bloodGroup: "", district: "", upazila: "" });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (form.password.length < 8) return setErr("Password must be at least 8 characters.");
    if (form.password !== form.confirm) return setErr("Passwords do not match.");
    if (!form.bloodGroup || !form.district || !form.upazila) return setErr("Please choose blood group, district and upazila.");
    setBusy(true);
    try {
      // Extra profile fields are defined server-side in lib/auth.ts; the standalone client type does not include them.
      const payload = { email: form.email, password: form.password, name: form.name, bloodGroup: form.bloodGroup, district: form.district, upazila: form.upazila };
      const { error } = await signUp.email(payload as unknown as Parameters<typeof signUp.email>[0]);
      if (error) throw new Error(error.message || "Registration failed");
      // Avatar uploads require a session, so upload after signup and save to profile.
      if (file) {
        try {
          const url = await uploadAvatar(file);
          await api.patch("/api/users/me/profile", { avatar: url });
        } catch {
          toast.error("Account created, but avatar upload failed. You can update it in Profile.");
        }
      }
      toast.success("Account created! Welcome to LifeLink.");
      router.push(safeNextPath(params.get("next")));
    } catch (ex) {
      const msg = errMsg(ex, "Registration failed. Please try again.");
      setErr(msg);
      toast.error(msg);
    }
    finally { setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="font-heading text-3xl font-extrabold">Join as a donor</h1>
      <p className="mt-2 text-muted-foreground">Create your LifeLink account. New accounts start as an active donor.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6" noValidate>
        {err ? <ErrorBanner message={err} /> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="rg-name"><input id="rg-name" required value={form.name} onChange={set("name")} className={inputCls} placeholder="Your name" autoComplete="name" /></Field>
          <Field label="Email" htmlFor="rg-email"><input id="rg-email" type="email" required value={form.email} onChange={set("email")} className={inputCls} placeholder="you@example.com" autoComplete="email" /></Field>
        </div>
        <Field label="Avatar (optional)" htmlFor="rg-avatar" hint="Uploaded securely through our server to ImgBB. JPG, PNG, WebP or GIF, under 5 MB.">
          <input id="rg-avatar" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className={inputCls} />
        </Field>
        <Field label="Blood group" htmlFor="rg-blood">
          <select id="rg-blood" required value={form.bloodGroup} onChange={set("bloodGroup")} className={inputCls}>
            <option value="">Select blood group</option>
            {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </Field>
        <LocationSelects district={form.district} upazila={form.upazila} idPrefix="rg" onDistrict={(v) => setForm((f) => ({ ...f, district: v }))} onUpazila={(v) => setForm((f) => ({ ...f, upazila: v }))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="rg-pass"><input id="rg-pass" type="password" required minLength={8} value={form.password} onChange={set("password")} className={inputCls} autoComplete="new-password" /></Field>
          <Field label="Confirm password" htmlFor="rg-confirm"><input id="rg-confirm" type="password" required value={form.confirm} onChange={set("confirm")} className={inputCls} autoComplete="new-password" /></Field>
        </div>
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Creating account…" : "Register"}</Button>
        <p className="text-center text-sm text-muted-foreground">Already registered? <Link href={isSafeInternalPath(params.get("next")) ? `/login?next=${encodeURIComponent(params.get("next")!)}` : "/login"} className="font-bold text-[#881337] underline underline-offset-4 dark:text-rose-300">Login</Link></p>
      </form>
    </div>
  );
}

export function RegisterClient() {
  return <Suspense fallback={<p className="mx-auto max-w-2xl px-4 py-12 text-sm text-muted-foreground">Loading…</p>}><RegisterForm /></Suspense>;
}
