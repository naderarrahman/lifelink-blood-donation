"use client";
import { errMsg } from "@/lib/api";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "@/lib/auth-client";
import { isSafeInternalPath, safeNextPath } from "@/components/hooks";
import { ErrorBanner, Field, inputCls } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const { error } = await signIn.email({ email, password });
      if (error) throw new Error(error.message || "Invalid email or password");
      toast.success("Signed in successfully.");
      router.push(safeNextPath(params.get("next")));
      router.refresh();
    } catch (ex) {
      const msg = errMsg(ex, "Login failed. Please try again.");
      setErr(msg);
      toast.error(msg);
    }
    finally { setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="mt-6 space-y-4 rounded-xl border border-border bg-card p-6" noValidate>
      {err ? <ErrorBanner message={err} /> : null}
      <Field label="Email" htmlFor="lg-email"><input id="lg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@example.com" autoComplete="email" /></Field>
      <Field label="Password" htmlFor="lg-pass"><input id="lg-pass" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} autoComplete="current-password" /></Field>
      <Button type="submit" disabled={busy} className="w-full">{busy ? "Signing in…" : "Login"}</Button>
      <p className="text-center text-sm text-muted-foreground">New to LifeLink? <Link href={isSafeInternalPath(params.get("next")) ? `/register?next=${encodeURIComponent(params.get("next")!)}` : "/register"} className="font-bold text-[#881337] underline underline-offset-4 dark:text-rose-300">Register</Link></p>
    </form>
  );
}

export function LoginClient() {
  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <h1 className="font-heading text-3xl font-extrabold">Welcome back</h1>
      <p className="mt-2 text-muted-foreground">Login to manage requests, your profile and funding.</p>
      <Suspense fallback={<p className="mt-6 text-sm text-muted-foreground">Loading…</p>}><LoginForm /></Suspense>
    </div>
  );
}
