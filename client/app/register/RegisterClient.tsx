
"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Heart,
  HeartHandshake,
  ImagePlus,
  Link2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";

import { signUp } from "@/lib/auth-client";
import { isSafeInternalPath, safeNextPath } from "@/components/hooks";
import { api, uploadAvatar, errMsg } from "@/lib/api";
import { BLOOD_GROUPS } from "@/lib/types";
import { LocationSelects } from "@/components/LocationSelects";
import { ErrorBanner } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    bloodGroup: "",
    district: "",
    upazila: "",
  });

  const [file, setFile] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarMethod, setAvatarMethod] = useState<"upload" | "url">("upload");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [formHovered, setFormHovered] = useState(false);

  const set = (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((current) => ({
        ...current,
        [key]: e.target.value,
      }));
    };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] ?? null;

    if (selectedFile && selectedFile.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5 MB.");
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
    setAvatarUrl("");
  };

  const handleAvatarUrl = (value: string) => {
    setAvatarUrl(value);
    setFile(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");

    if (form.password.length < 8) {
      setErr("Password must be at least 8 characters.");
      return;
    }

    if (form.password !== form.confirm) {
      setErr("Passwords do not match.");
      return;
    }

    if (!form.bloodGroup || !form.district || !form.upazila) {
      setErr("Please choose blood group, district and upazila.");
      return;
    }

    if (avatarUrl.trim()) {
      try {
        const parsedUrl = new URL(avatarUrl.trim());

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          setErr("Please provide a valid image URL.");
          return;
        }
      } catch {
        setErr("Please provide a valid image URL.");
        return;
      }
    }

    setBusy(true);

    try {
      const payload = {
        email: form.email,
        password: form.password,
        name: form.name,
        bloodGroup: form.bloodGroup,
        district: form.district,
        upazila: form.upazila,
      };

      const { error } = await signUp.email(
        payload as unknown as Parameters<typeof signUp.email>[0]
      );

      if (error) {
        throw new Error(error.message || "Registration failed");
      }

      if (file || avatarUrl.trim()) {
        try {
          const url = file
            ? await uploadAvatar(file)
            : avatarUrl.trim();

          await api.patch("/api/users/me/profile", {
            avatar: url,
          });
        } catch {
          toast.error(
            "Account created, but avatar could not be saved. You can update it in Profile."
          );
        }
      }

      toast.success("Account created! Welcome to LifeLink.");
      // Mirror LoginClient: push + refresh so the router cache and server
      // session state are resynchronized with the cookie set by sign-up
      // (clears any unauthenticated prefetched dashboard state).
      router.push(safeNextPath(params.get("next")));
      router.refresh();
    } catch (ex) {
      const msg = errMsg(ex, "Registration failed. Please try again.");
      setErr(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const loginHref = isSafeInternalPath(params.get("next"))
    ? `/login?next=${encodeURIComponent(params.get("next")!)}`
    : "/login";

  const inputClass =
    "h-14 w-full rounded-xl border border-slate-300 bg-white px-4 text-[15px] text-[#172033] outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-400 focus:border-[#e50920] focus:ring-4 focus:ring-rose-500/10 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:hover:border-slate-500 dark:focus:border-rose-400 dark:focus:bg-slate-900 dark:focus:ring-rose-500/10";

  const labelClass =
    "mb-2.5 block text-sm font-bold text-[#172033] dark:text-slate-100";

  return (
    <main className="relative min-h-[calc(100vh-80px)] overflow-hidden bg-[#fffafa] px-4 py-8 dark:bg-[#0b1220] sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute -left-32 top-20 size-80 rounded-full bg-rose-200/30 blur-[100px] dark:bg-rose-950/20" />
      <div className="pointer-events-none absolute -right-32 bottom-0 size-96 rounded-full bg-orange-100/50 blur-[110px] dark:bg-rose-950/20" />

      <div className="relative mx-auto grid max-w-7xl items-start gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        {/* Left animated visual */}
        <section
          className={`hidden transition-all duration-700 lg:sticky lg:top-24 lg:block lg:self-start lg:pt-3 ${
            formHovered
              ? "auth-visual-active -translate-y-1"
              : "auth-visual translate-y-0"
          }`}
        >
          <div className="inline-flex animate-[authFadeUp_0.8s_ease-out_both] items-center gap-2 rounded-full border border-rose-100 bg-white px-4 py-2 text-sm font-semibold text-[#e50920] shadow-sm dark:border-rose-900/40 dark:bg-slate-900">
            <Sparkles size={16} />
            Join the LifeLink community
          </div>

          <h1 className="mt-6 animate-[authFadeUp_0.9s_ease-out_both] max-w-lg text-5xl font-extrabold leading-[1.15] tracking-tight text-[#172033] dark:text-white xl:text-[58px]">
            Your one step can
            <span className="relative mt-2 block text-[#e50920]">
              save a life.
              <span className="absolute -bottom-2 left-0 h-1.5 w-28 rounded-full bg-rose-200 dark:bg-rose-900" />
            </span>
          </h1>

          <p className="mt-6 max-w-md animate-[authFadeUp_1s_ease-out_both] text-base leading-8 text-slate-600 dark:text-slate-400">
            Become part of a community that connects blood donors with people
            who need them. Create your account and make a difference.
          </p>

          <div
            className={`relative mt-7 flex min-h-[245px] items-center justify-center rounded-[30px] transition-all duration-700 ${
              formHovered
                ? "scale-[1.02] bg-rose-50/70 shadow-xl shadow-rose-100/60 dark:bg-rose-950/10 dark:shadow-none"
                : "bg-transparent"
            }`}
          >
            <div className="absolute size-64 animate-[authSpin_40s_linear_infinite] rounded-full border border-rose-200/70 dark:border-rose-900/40" />
            <div className="absolute size-48 rounded-full border border-dashed border-rose-300 dark:border-rose-800" />

            <div
              className={`relative flex size-36 animate-[authFloat_5s_ease-in-out_infinite] items-center justify-center rounded-[38px] bg-[#e50920] shadow-[0_24px_60px_rgba(229,9,32,0.25)] transition-transform duration-700 ${
                formHovered ? "scale-110 rotate-3" : "scale-100"
              }`}
            >
              <HeartHandshake
                size={68}
                strokeWidth={1.5}
                className="text-white"
              />
            </div>

            <div
              className={`absolute left-0 top-10 rounded-2xl border border-rose-100 bg-white p-4 shadow-xl shadow-rose-100/40 transition-all duration-700 dark:border-slate-700 dark:bg-slate-900 dark:shadow-none ${
                formHovered
                  ? "-translate-x-2 -translate-y-2"
                  : "animate-[authFloat_5s_ease-in-out_infinite]"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-[#e50920] dark:bg-rose-950/50">
                  <Heart size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#172033] dark:text-white">
                    Give hope
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Be a blood donor
                  </p>
                </div>
              </div>
            </div>

            <div
              className={`absolute bottom-8 right-0 rounded-2xl border border-rose-100 bg-white p-4 shadow-xl shadow-rose-100/40 transition-all duration-700 dark:border-slate-700 dark:bg-slate-900 dark:shadow-none ${
                formHovered
                  ? "translate-x-2 translate-y-2"
                  : "animate-[authFloat_6s_ease-in-out_infinite_reverse]"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40">
                  <ShieldCheck size={21} />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#172033] dark:text-white">
                    One community
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Connected by care
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex animate-[authFadeUp_1.1s_ease-out_both] items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
            <div className="flex -space-x-2">
              <span className="size-8 rounded-full border-2 border-[#fffafa] bg-rose-200 dark:border-[#0b1220]" />
              <span className="size-8 rounded-full border-2 border-[#fffafa] bg-orange-200 dark:border-[#0b1220]" />
              <span className="size-8 rounded-full border-2 border-[#fffafa] bg-red-300 dark:border-[#0b1220]" />
            </div>
            Every donor can make a difference.
          </div>
        </section>

        {/* Right registration form */}
        <section
          onMouseEnter={() => setFormHovered(true)}
          onMouseLeave={() => setFormHovered(false)}
          className="mx-auto w-full max-w-[650px]"
        >
          <div className="rounded-[26px] border border-slate-200 bg-white p-6 shadow-[0_24px_80px_rgba(23,32,51,0.13)] ring-1 ring-slate-100 transition-all duration-300 hover:shadow-[0_28px_90px_rgba(229,9,32,0.13)] dark:border-slate-700 dark:bg-[#111b2d] dark:shadow-[0_20px_70px_rgba(0,0,0,0.25)] dark:ring-slate-800 sm:p-9 lg:p-10">
            <div className="mb-8 border-b border-slate-100 pb-7 dark:border-slate-700">
              <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-[#e50920] dark:bg-rose-950/40">
                <HeartHandshake size={25} />
              </div>

              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#e50920]">
                Create your account
              </p>

              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#111827] dark:text-white sm:text-4xl">
                Join as a donor
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                Fill in your information to become part of LifeLink.
              </p>
            </div>

            {err && (
              <div className="mb-6">
                <ErrorBanner message={err} />
              </div>
            )}

            <form onSubmit={submit} noValidate className="space-y-7">
              {/* Personal information */}
              <div>
                <h3 className="mb-4 text-sm font-extrabold text-[#172033] dark:text-white">
                  Personal information
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="rg-name" className={labelClass}>
                      Full name
                    </label>
                    <input
                      id="rg-name"
                      required
                      value={form.name}
                      onChange={set("name")}
                      placeholder="Your full name"
                      autoComplete="name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="rg-email" className={labelClass}>
                      Email address
                    </label>
                    <input
                      id="rg-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={set("email")}
                      placeholder="you@example.com"
                      autoComplete="email"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Avatar */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-bold text-[#172033] dark:text-slate-100">
                    Profile picture
                    <span className="ml-1 font-normal text-slate-500">
                      (Optional)
                    </span>
                  </label>
                  <span className="text-xs text-slate-500">
                    Choose one method
                  </span>
                </div>

                <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1.5 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarMethod("upload");
                      setAvatarUrl("");
                    }}
                    className={`flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-bold transition ${
                      avatarMethod === "upload"
                        ? "bg-white text-[#e50920] shadow-sm dark:bg-slate-800"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                    }`}
                  >
                    <Upload size={16} />
                    Upload image
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAvatarMethod("url");
                      setFile(null);
                    }}
                    className={`flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-bold transition ${
                      avatarMethod === "url"
                        ? "bg-white text-[#e50920] shadow-sm dark:bg-slate-800"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                    }`}
                  >
                    <Link2 size={16} />
                    Image URL
                  </button>
                </div>

                {avatarMethod === "upload" ? (
                  <label
                    htmlFor="rg-avatar"
                    className="flex min-h-[115px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center transition hover:border-[#e50920] hover:bg-rose-50/50 dark:border-slate-600 dark:bg-slate-900/60 dark:hover:border-rose-700"
                  >
                    <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-white text-[#e50920] shadow-sm dark:bg-slate-800">
                      {file ? <ImagePlus size={20} /> : <Upload size={20} />}
                    </div>

                    <span className="text-sm font-bold text-[#172033] dark:text-white">
                      {file ? file.name : "Click to upload your picture"}
                    </span>

                    <span className="mt-1 text-xs text-slate-500">
                      JPG, PNG, WebP or GIF · Under 5 MB
                    </span>

                    <input
                      id="rg-avatar"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                ) : (
                  <div>
                    <div className="relative">
                      <Link2
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                      />
                      <input
                        type="url"
                        value={avatarUrl}
                        onChange={(e) => handleAvatarUrl(e.target.value)}
                        placeholder="https://example.com/profile.jpg"
                        className={`${inputClass} pl-11`}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      Paste a publicly accessible image URL.
                    </p>
                  </div>
                )}

                {(file || avatarUrl.trim()) && (
                  <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                    <div className="flex min-w-0 items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck size={17} className="shrink-0" />
                      <span className="truncate">
                        {file ? file.name : "Image URL added"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null);
                        setAvatarUrl("");
                      }}
                      aria-label="Remove profile image"
                      className="ml-2 rounded-lg p-1 text-slate-500 transition hover:bg-white hover:text-red-500 dark:hover:bg-slate-800"
                    >
                      <X size={17} />
                    </button>
                  </div>
                )}
              </div>

              {/* Blood group */}
              <div>
                <label htmlFor="rg-blood" className={labelClass}>
                  Blood group
                </label>
                <select
                  id="rg-blood"
                  required
                  value={form.bloodGroup}
                  onChange={set("bloodGroup")}
                  className={inputClass}
                >
                  <option value="">Select your blood group</option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              {/* Location */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-900/70">
                <div className="mb-4 flex items-center gap-2">
                  <MapPin size={18} className="text-[#e50920]" />
                  <span className="text-sm font-extrabold text-[#172033] dark:text-white">
                    Your location
                  </span>
                </div>

                <LocationSelects
                  district={form.district}
                  upazila={form.upazila}
                  idPrefix="rg"
                  onDistrict={(value) =>
                    setForm((current) => ({
                      ...current,
                      district: value,
                    }))
                  }
                  onUpazila={(value) =>
                    setForm((current) => ({
                      ...current,
                      upazila: value,
                    }))
                  }
                />
              </div>

              {/* Password */}
              <div>
                <h3 className="mb-4 text-sm font-extrabold text-[#172033] dark:text-white">
                  Secure your account
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="rg-pass" className={labelClass}>
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="rg-pass"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={8}
                        value={form.password}
                        onChange={set("password")}
                        autoComplete="new-password"
                        placeholder="At least 8 characters"
                        className={`${inputClass} pr-12`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((value) => !value)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:text-[#e50920]"
                      >
                        {showPassword ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="rg-confirm" className={labelClass}>
                      Confirm password
                    </label>
                    <div className="relative">
                      <input
                        id="rg-confirm"
                        type={showConfirm ? "text" : "password"}
                        required
                        value={form.confirm}
                        onChange={set("confirm")}
                        autoComplete="new-password"
                        placeholder="Re-enter password"
                        className={`${inputClass} pr-12`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((value) => !value)}
                        aria-label={
                          showConfirm ? "Hide password" : "Show password"
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:text-[#e50920]"
                      >
                        {showConfirm ? (
                          <EyeOff size={19} />
                        ) : (
                          <Eye size={19} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  Use at least 8 characters for your password.
                </p>
              </div>

              <Button
                type="submit"
                disabled={busy}
                className="group h-14 w-full rounded-xl bg-[#e50920] text-base font-bold text-white shadow-lg shadow-rose-200/60 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#c9081c] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-none"
              >
                {busy ? "Creating account..." : "Create my account"}
                {!busy && (
                  <ArrowRight
                    size={19}
                    className="ml-2 transition-transform group-hover:translate-x-1"
                  />
                )}
              </Button>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-700" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-4 text-[11px] font-bold tracking-wider text-slate-500 dark:bg-[#111b2d]">
                    ALREADY A MEMBER?
                  </span>
                </div>
              </div>

              <p className="text-center text-sm text-slate-600 dark:text-slate-400">
                Already have an account?{" "}
                <Link
                  href={loginHref}
                  className="font-extrabold text-[#e50920] underline-offset-4 hover:underline"
                >
                  Login
                </Link>
              </p>
            </form>
          </div>

          <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck size={15} className="text-emerald-500" />
            Your information is handled securely.
          </p>
        </section>
      </div>
    </main>
  );
}

export function RegisterClient() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-12 text-sm text-muted-foreground">
          Loading registration...
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
