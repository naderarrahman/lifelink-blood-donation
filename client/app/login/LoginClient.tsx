
"use client";

import { errMsg } from "@/lib/api";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  HeartHandshake,
  ShieldCheck,
  Droplet,
  Sparkles,
  Activity,
} from "lucide-react";

import { signIn } from "@/lib/auth-client";
import { isSafeInternalPath, safeNextPath } from "@/components/hooks";
import { ErrorBanner } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const next = params.get("next");

  const registerHref = isSafeInternalPath(next)
    ? `/register?next=${encodeURIComponent(next!)}`
    : "/register";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setBusy(true);

    try {
      const { error } = await signIn.email({ email, password });

      if (error) {
        throw new Error(error.message || "Invalid email or password");
      }

      toast.success("Signed in successfully.");
      router.push(safeNextPath(params.get("next")));
      router.refresh();
    } catch (ex) {
      const msg = errMsg(ex, "Login failed. Please try again.");
      setErr(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {err && <ErrorBanner message={err} />}

      <div className="space-y-2.5">
        <label
          htmlFor="lg-email"
          className="block text-sm font-bold text-[#172033] dark:text-white"
        >
          Email address
        </label>

        <input
          id="lg-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-14 w-full rounded-xl border border-slate-300 bg-white px-5 text-[15px] text-[#172033] outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-400 focus:border-[#e50920] focus:ring-4 focus:ring-rose-500/10 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:border-slate-500 dark:focus:border-rose-400 dark:focus:ring-rose-500/10"
          placeholder="name@example.com"
          autoComplete="email"
        />
      </div>

      <div className="space-y-2.5">
        <label
          htmlFor="lg-pass"
          className="block text-sm font-bold text-[#172033] dark:text-white"
        >
          Password
        </label>

        <div className="relative">
          <input
            id="lg-pass"
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-14 w-full rounded-xl border border-slate-300 bg-white px-5 pr-14 text-[15px] text-[#172033] outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-400 focus:border-[#e50920] focus:ring-4 focus:ring-rose-500/10 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:border-slate-500 dark:focus:border-rose-400 dark:focus:ring-rose-500/10"
            placeholder="Enter your password"
            autoComplete="current-password"
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition-colors hover:text-[#e50920]"
          >
            {showPassword ? (
              <EyeOff className="size-5" />
            ) : (
              <Eye className="size-5" />
            )}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        disabled={busy}
        className="group h-14 w-full rounded-xl bg-[#e50920] text-base font-bold text-white shadow-lg shadow-red-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#c9071b] hover:shadow-xl hover:shadow-red-500/25 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? (
          "Signing in..."
        ) : (
          <span className="flex items-center justify-center gap-2">
            Sign in to your account
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        )}
      </Button>

      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200 dark:border-white/10" />
        </div>

        <div className="relative flex justify-center">
          <span className="bg-white px-4 text-[11px] font-bold tracking-wider text-slate-500 dark:bg-[#172033]">
            NEW TO LIFELINK?
          </span>
        </div>
      </div>

      <p className="text-center text-sm text-slate-600 dark:text-slate-400">
        Don&apos;t have an account?{" "}
        <Link
          href={registerHref}
          className="font-extrabold text-[#e50920] underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function LoginClient() {
  const [formHovered, setFormHovered] = useState(false);

  return (
    <main className="relative min-h-[calc(100vh-80px)] overflow-hidden bg-[#fffafa] dark:bg-[#0b1220]">
      <div className="pointer-events-none absolute -left-40 top-20 size-[420px] rounded-full bg-rose-100/60 blur-[100px] dark:bg-rose-900/10" />
      <div className="pointer-events-none absolute -right-40 bottom-0 size-[420px] rounded-full bg-rose-100/50 blur-[100px] dark:bg-rose-900/10" />

      <div className="relative mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:px-8 lg:py-16">
        {/* Left animated visual */}
        <section
          className={`relative hidden lg:block ${
            formHovered ? "auth-visual-active" : "auth-visual"
          }`}
        >
          <div className="max-w-xl">
            <span className="inline-flex animate-[authFadeUp_0.8s_ease-out_both] items-center gap-2 rounded-full border border-rose-100 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#e50920] shadow-sm dark:border-rose-500/20 dark:bg-white/5">
              <Sparkles className="size-3.5" />
              Together, we save lives
            </span>

            <h2 className="mt-8 animate-[authFadeUp_0.9s_ease-out_both] font-heading text-5xl font-extrabold leading-[1.16] tracking-tight text-[#172033] xl:text-6xl dark:text-white">
              Your presence
              <br />
              can make a
              <span className="relative ml-3 inline-block text-[#e50920]">
                difference.
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 260 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 9C68 1 186 -1 257 6"
                    stroke="#e50920"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>

            <p className="mt-8 max-w-md animate-[authFadeUp_1s_ease-out_both] text-base leading-8 text-slate-600 dark:text-slate-400">
              Sign in to your LifeLink account and stay connected with a
              community that turns compassion into action.
            </p>
          </div>

          <div
            className={`relative mt-12 flex min-h-[300px] items-center justify-center overflow-hidden rounded-[32px] border transition-all duration-700 ${
              formHovered
                ? "scale-[1.02] border-rose-200 bg-gradient-to-br from-[#ffe4e8] via-white to-[#ffd6dd] shadow-2xl shadow-rose-200/50 dark:border-rose-400/20 dark:from-[#1b293f] dark:via-[#172033] dark:to-[#301b2a]"
                : "border-rose-100 bg-gradient-to-br from-[#fff1f3] via-white to-[#ffe4e8] dark:border-white/10 dark:from-[#1b293f] dark:via-[#172033] dark:to-[#301b2a]"
            }`}
          >
            <div className="absolute left-10 top-10 size-20 animate-[authFloat_6s_ease-in-out_infinite] rounded-full bg-rose-200/40 blur-2xl dark:bg-rose-500/10" />
            <div className="absolute bottom-8 right-10 size-32 animate-[authFloat_8s_ease-in-out_infinite_reverse] rounded-full bg-rose-200/50 blur-3xl dark:bg-rose-500/10" />

            <div
              className={`relative flex size-64 items-center justify-center transition-transform duration-700 ${
                formHovered ? "scale-105 rotate-2" : "scale-100"
              }`}
            >
              <div
                className={`absolute inset-0 rounded-full border border-dashed border-rose-300/70 transition-transform duration-1000 dark:border-rose-300/20 ${
                  formHovered
                    ? "rotate-45 scale-105"
                    : "animate-[authSpin_35s_linear_infinite]"
                }`}
              />
              <div className="absolute inset-8 rounded-full border border-rose-200 dark:border-rose-300/10" />
              <div className="absolute inset-16 rounded-full bg-rose-200/40 blur-xl dark:bg-rose-500/10" />

              <div className="relative flex size-32 animate-[authFloat_5s_ease-in-out_infinite] items-center justify-center rounded-[38px] bg-gradient-to-br from-[#f21b35] to-[#bd001b] shadow-2xl shadow-red-500/30">
                <Droplet className="size-[76px] fill-white text-white" />
              </div>

              <div
                className={`absolute -left-9 top-10 flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl shadow-rose-900/5 transition-all duration-700 dark:border-white/10 dark:bg-[#26344d] ${
                  formHovered
                    ? "-translate-x-2 -translate-y-2"
                    : "animate-[authFloat_5s_ease-in-out_infinite]"
                }`}
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-rose-50 text-[#e50920] dark:bg-rose-500/10">
                  <HeartHandshake className="size-5" />
                </span>
                <div>
                  <p className="text-[10px] font-medium text-slate-500">
                    Your impact
                  </p>
                  <p className="text-xs font-bold text-[#172033] dark:text-white">
                    Be someone&apos;s hero
                  </p>
                </div>
              </div>

              <div
                className={`absolute -bottom-1 -right-10 flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl shadow-rose-900/5 transition-all duration-700 dark:border-white/10 dark:bg-[#26344d] ${
                  formHovered
                    ? "translate-x-2 translate-y-2"
                    : "animate-[authFloat_6s_ease-in-out_infinite_reverse]"
                }`}
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
                  <ShieldCheck className="size-5" />
                </span>
                <div>
                  <p className="text-[10px] font-medium text-slate-500">
                    Community
                  </p>
                  <p className="text-xs font-bold text-[#172033] dark:text-white">
                    Connected by care
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 flex animate-[authFadeUp_1.1s_ease-out_both] items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
            <span className="flex size-9 items-center justify-center rounded-xl bg-rose-50 text-[#e50920] dark:bg-rose-500/10">
              <Activity className="size-4" />
            </span>
            <span>
              Every drop counts.{" "}
              <strong className="text-[#172033] dark:text-white">
                Every donor matters.
              </strong>
            </span>
          </div>
        </section>

        {/* Right Login Form */}
        <section
          onMouseEnter={() => setFormHovered(true)}
          onMouseLeave={() => setFormHovered(false)}
          className="mx-auto w-full max-w-[500px]"
        >
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_24px_80px_rgba(23,32,51,0.13)] ring-1 ring-slate-100 transition-all duration-300 hover:shadow-[0_28px_90px_rgba(229,9,32,0.13)] dark:border-slate-700 dark:bg-[#172033] dark:shadow-[0_20px_70px_rgba(0,0,0,0.25)] dark:ring-slate-800 sm:p-9 lg:p-10">
            <div className="mb-8 border-b border-slate-100 pb-7 dark:border-slate-700">
              <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-[#e50920] dark:bg-rose-950/40">
                <HeartHandshake size={25} />
              </div>

              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#e50920]">
                Welcome back
              </span>

              <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl dark:text-white">
                Sign in to LifeLink
              </h1>

              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
                Your next meaningful connection starts here. Enter your
                account details to continue.
              </p>
            </div>

            <Suspense
              fallback={
                <div className="space-y-5 py-8">
                  <div className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-white/10" />
                  <div className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-white/10" />
                  <div className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-white/10" />
                </div>
              }
            >
              <LoginForm />
            </Suspense>
          </div>

          <div className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="size-4 text-emerald-500" />
            Your account information is protected.
          </div>
        </section>
      </div>
    </main>
  );
}
