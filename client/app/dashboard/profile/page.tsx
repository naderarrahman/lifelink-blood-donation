"use client";

import { useState } from "react";
import {
  Camera,
  CheckCircle2,
  Droplet,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Save,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";

import { api, uploadAvatar, errMsg } from "@/lib/api";
import { useDashboardProfile } from "@/components/hooks";
import { BLOOD_GROUPS } from "@/lib/types";
import { LocationSelects } from "@/components/LocationSelects";
import {
  ErrorBanner,
  Field,
  RoleBadge,
  SuccessBanner,
  UserStatusBadge,
  inputCls,
  readOnlyCls,
} from "@/components/ui";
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
  const [f, setF] = useState({
    name: "",
    bloodGroup: "",
    district: "",
    upazila: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [prevProfileId, setPrevProfileId] = useState<string | undefined>(
    undefined
  );

  if (profile && profile.id !== prevProfileId) {
    setPrevProfileId(profile.id);
    setF({
      name: profile.name,
      bloodGroup: profile.bloodGroup ?? "",
      district: profile.district ?? "",
      upazila: profile.upazila ?? "",
    });
  }

  if (!ready || !profile) {
    return <DashboardLoadingFrame label="Loading profile…" />;
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault();

    setBusy(true);
    setErr("");
    setOk("");

    try {
      let avatar: string | undefined;

      if (file) {
        avatar = await uploadAvatar(file);
      }

      await api.patch("/api/users/me/profile", {
        name: f.name,
        bloodGroup: f.bloodGroup || undefined,
        district: f.district || undefined,
        upazila: f.upazila || undefined,
        ...(avatar ? { avatar } : {}),
      });

      setOk("Profile updated.");
      setEditing(false);
      setFile(null);

      toast.success(
        avatar ? "Profile and avatar updated." : "Profile updated."
      );

      setTimeout(() => window.location.reload(), 650);
    } catch (ex) {
      const msg = errMsg(ex, "Could not save profile.");
      setErr(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const cancelEditing = () => {
    setEditing(false);
    setFile(null);
    setErr("");
    setOk("");

    setF({
      name: profile.name,
      bloodGroup: profile.bloodGroup ?? "",
      district: profile.district ?? "",
      upazila: profile.upazila ?? "",
    });
  };

  const dis = !editing;
  const avatarSrc = profile.avatar ?? profile.image;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-rose-600">
            <UserRound className="size-4" />
            Account Settings
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#172033] sm:text-3xl">
            My Profile
          </h1>

          <p className="mt-1.5 text-sm text-slate-500">
            Manage your personal information and donor details.
          </p>
        </div>

        {!editing ? (
          <Button
            onClick={() => {
              setEditing(true);
              setErr("");
              setOk("");
            }}
            className="gap-2 self-start bg-[#e50920] text-white shadow-sm hover:bg-[#c9081c] sm:self-auto"
          >
            <Pencil className="size-4" />
            Edit Profile
          </Button>
        ) : (
          <div className="flex items-center gap-2 self-start">
            <Button
              type="button"
              variant="outline"
              onClick={cancelEditing}
              disabled={busy}
              className="gap-2"
            >
              <X className="size-4" />
              Cancel
            </Button>

            <Button
              type="submit"
              form="profile-form"
              disabled={busy}
              className="gap-2 bg-[#e50920] text-white hover:bg-[#c9081c]"
            >
              <Save className="size-4" />
              {busy ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        )}
      </div>

      {/* Profile identity card */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-28 overflow-hidden bg-gradient-to-r from-[#172033] via-[#202e49] to-[#34415b] sm:h-36">
          <div className="absolute -right-10 -top-24 size-64 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-16 size-44 rounded-full border border-white/10" />
          <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-rose-500 via-red-500 to-transparent" />
        </div>

        <div className="relative flex flex-col gap-5 px-5 pb-6 sm:flex-row sm:items-end sm:px-8">
          <div className="-mt-12 flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-rose-50 shadow-md sm:-mt-14 sm:size-28">
            {avatarSrc ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={avatarSrc}
                alt="Profile avatar"
                className="size-full object-cover"
              />
            ) : (
              <span className="text-4xl font-bold text-[#e50920]">
                {profile.name?.[0]?.toUpperCase() ?? "U"}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 pb-0.5">
            <h2 className="truncate text-xl font-bold text-[#172033]">
              {profile.name}
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <RoleBadge role={profile.role} />
              <UserStatusBadge status={profile.status} />
            </div>

            <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
              <Mail className="size-4 shrink-0" />
              <span className="truncate">{profile.email}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-xl border border-rose-100 bg-rose-50 px-3 py-2 sm:mb-1 sm:self-auto">
            <ShieldCheck className="size-4 text-rose-600" />
            <span className="text-xs font-semibold text-rose-700">
              Account Profile
            </span>
          </div>
        </div>
      </section>

      {/* Feedback messages */}
      {err ? (
        <div>
          <ErrorBanner message={err} />
        </div>
      ) : null}

      {ok ? (
        <div>
          <SuccessBanner message={ok} />
        </div>
      ) : null}

      {/* Profile form */}
      <form id="profile-form" onSubmit={save} className="space-y-6">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <UserRound className="size-5" />
            </div>

            <div>
              <h3 className="font-bold text-[#172033]">
                Personal Information
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Your basic account information
              </p>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
            <Field label="Full Name" htmlFor="pf-name">
              <input
                id="pf-name"
                disabled={dis}
                value={f.name}
                onChange={(e) =>
                  setF({ ...f, name: e.target.value })
                }
                className={cn(
                  inputCls,
                  dis && readOnlyCls
                )}
                placeholder="Enter your full name"
              />
            </Field>

            <Field
              label="Email Address"
              htmlFor="pf-email"
              hint="Email address cannot be changed."
            >
              <div className="relative">
                <input
                  id="pf-email"
                  readOnly
                  disabled
                  value={profile.email}
                  className={cn(
                    inputCls,
                    readOnlyCls,
                    "pr-10"
                  )}
                />

                <Lock className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              </div>
            </Field>

            <div className="sm:col-span-2">
              <Field
                label="Profile Picture"
                htmlFor="pf-avatar"
                hint={
                  editing
                    ? "PNG, JPG, WEBP or GIF. Choose a new image to replace your avatar."
                    : "Click Edit Profile to change your picture."
                }
              >
                <div
                  className={cn(
                    "rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 transition-colors",
                    editing && "border-rose-200 bg-rose-50/40"
                  )}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-rose-600 shadow-sm">
                      <Camera className="size-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-700">
                        {file ? file.name : "Upload profile picture"}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {file
                          ? "New picture selected"
                          : "Select an image from your device"}
                      </p>
                    </div>

                    <input
                      id="pf-avatar"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      disabled={dis}
                      onChange={(e) =>
                        setFile(e.target.files?.[0] ?? null)
                      }
                      className={cn(
                        "block w-full min-w-0 text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-[#172033] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#25344e] disabled:opacity-50 sm:w-auto",
                        dis && "cursor-not-allowed"
                      )}
                    />
                  </div>
                </div>
              </Field>
            </div>
          </div>
        </section>

        {/* Donor information */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Droplet className="size-5" />
            </div>

            <div>
              <h3 className="font-bold text-[#172033]">
                Donation Information
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Information that helps connect you with people in need
              </p>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
            <Field label="Blood Group" htmlFor="pf-blood">
              <select
                id="pf-blood"
                disabled={dis}
                value={f.bloodGroup}
                onChange={(e) =>
                  setF({ ...f, bloodGroup: e.target.value })
                }
                className={cn(
                  inputCls,
                  dis && readOnlyCls
                )}
              >
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </Field>

            <div className="flex items-center gap-3 rounded-xl border border-rose-100 bg-rose-50/60 px-4 py-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-rose-600">
                <Droplet className="size-5" />
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">
                  Selected Blood Group
                </p>
                <p className="mt-0.5 text-lg font-bold text-[#e50920]">
                  {f.bloodGroup || "Not selected"}
                </p>
              </div>
            </div>

            <div className="sm:col-span-2">
              <div className="mb-4 flex items-center gap-2">
                <MapPin className="size-4 text-rose-600" />
                <h4 className="text-sm font-semibold text-[#172033]">
                  Location Details
                </h4>
              </div>

              <fieldset disabled={dis}>
                <legend className="sr-only">
                  District and upazila
                </legend>

                <LocationSelects
                  district={f.district}
                  upazila={f.upazila}
                  idPrefix="pf"
                  onDistrict={(v) =>
                    setF({ ...f, district: v })
                  }
                  onUpazila={(v) =>
                    setF({ ...f, upazila: v })
                  }
                />
              </fieldset>
            </div>
          </div>
        </section>

        {/* Bottom actions */}
        {editing ? (
          <div className="flex flex-col-reverse gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-slate-500">
              Make sure your information is correct before saving.
            </p>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={cancelEditing}
                disabled={busy}
                className="flex-1 gap-2 sm:flex-none"
              >
                <X className="size-4" />
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={busy}
                className="flex-1 gap-2 bg-[#e50920] text-white hover:bg-[#c9081c] sm:flex-none"
              >
                {busy ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Saving…
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="size-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : null}
      </form>
    </div>
  );
}
