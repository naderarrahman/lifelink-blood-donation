"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Droplet,
  HeartHandshake,
  Info,
  Mail,
  MapPin,
  MapPinned,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { api, errMsg } from "@/lib/api";
import { useRequireAuth } from "@/components/hooks";
import {
  BloodBadge,
  ErrorBanner,
  Field,
  Modal,
  Spinner,
  StatusBadge,
  SuccessBanner,
  inputCls,
  readOnlyCls,
} from "@/components/ui";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { DonationRequest } from "@/lib/types";

type RequestDetailsClientProps = {
  id: string;
};

type InfoItemProps = {
  icon: ReactNode;
  label: string;
  value: ReactNode;
};

function InfoItem({ icon, label, value }: InfoItemProps) {
  return (
    <div className="flex min-w-0 gap-3 rounded-2xl border border-slate-100 bg-white p-4 dark:border-white/[0.07] dark:bg-white/[0.03]">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-[#e50920] dark:bg-rose-950/40 dark:text-rose-300">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
          {label}
        </p>
        <div className="mt-1 break-words text-sm font-semibold text-[#172033] dark:text-slate-100">
          {value}
        </div>
      </div>
    </div>
  );
}

export function RequestDetailsClient({ id }: RequestDetailsClientProps) {
  const { profile, ready, profileSettled } = useRequireAuth();

  const [reqDoc, setReqDoc] = useState<DonationRequest | null>(null);
  const [loadedForId, setLoadedForId] = useState("");
  const [err, setErr] = useState("");
  const [modal, setModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");

  useEffect(() => {
    if (!profile) return;

    let alive = true;

    api
      .get<DonationRequest>(`/api/donation-requests/${id}`)
      .then((data) => {
        if (!alive) return;

        setReqDoc(data);
        setErr("");
        setLoadedForId(id);
      })
      .catch((error) => {
        if (!alive) return;

        setReqDoc(null);
        setErr(errMsg(error, "Could not load this request."));
        setLoadedForId(id);
      });

    return () => {
      alive = false;
    };
  }, [id, profile?.id]);

  const loading = loadedForId !== id;

  if (!ready || !profile || !profileSettled) {
    return <Spinner label="Checking your session…" />;
  }

  if (loading) {
    return <Spinner label="Loading request…" />;
  }

  if (!reqDoc) {
    return (
      <main className="min-h-[70vh] bg-[#fffafa] px-4 py-16 dark:bg-[#0b1220]">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-3xl border border-rose-100 bg-white p-7 dark:border-white/10 dark:bg-[#111a2a]">
            <ErrorBanner
              message={err || "Could not find this donation request."}
            />

            <Link
              href="/donation-requests"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#e50920] hover:underline"
            >
              <ArrowLeft className="size-4" />
              Back to donation requests
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const own = reqDoc.requesterId === profile.id;
  const blocked = profile.status === "blocked";

  // Only donors and admins can claim a request.
  const canDonate = profile.role === "donor" || profile.role === "admin";

  const confirm = async () => {
    if (busy || blocked || own || !canDonate) return;

    setBusy(true);
    setErr("");

    try {
      const data = await api.post<DonationRequest>(
        `/api/donation-requests/${id}/claim`
      );

      setReqDoc(data);
      setModal(false);
      setDone(
        "Thank you! This request is now in progress with you as the donor."
      );

      toast.success("Thank you! You have claimed this donation request.");
    } catch (error) {
      const message = errMsg(error, "Could not confirm donation.");
      setErr(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const rows: [string, ReactNode][] = [
    ["Recipient", reqDoc.recipientName],
    ["Blood group", <BloodBadge key="blood" group={reqDoc.bloodGroup} />],
    ["Status", <StatusBadge key="status" status={reqDoc.status} />],
    [
      "Location",
      `${reqDoc.recipientUpazila}, ${reqDoc.recipientDistrict}`,
    ],
    ["Hospital", reqDoc.hospitalName],
    ...(reqDoc.fullAddress
      ? [["Full address", reqDoc.fullAddress] as [string, ReactNode]]
      : []),
    ["Donation date", reqDoc.donationDate],
    ["Donation time", reqDoc.donationTime],
    [
      "Requester",
      reqDoc.requesterEmail
        ? `${reqDoc.requesterName} (${reqDoc.requesterEmail})`
        : reqDoc.requesterName,
    ],
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fffafa] text-[#172033] dark:bg-[#0b1220] dark:text-white">
      <div className="pointer-events-none absolute -right-40 top-0 size-[420px] rounded-full bg-rose-200/30 blur-3xl dark:bg-rose-900/10" />
      <div className="pointer-events-none absolute -left-40 top-[500px] size-[350px] rounded-full bg-pink-100/40 blur-3xl dark:bg-pink-950/10" />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Link
          href="/donation-requests"
          className="group inline-flex items-center gap-2 rounded-full border border-rose-100 bg-white px-4 py-2 text-sm font-bold text-slate-600 shadow-sm transition hover:border-rose-300 hover:text-[#e50920] dark:border-white/10 dark:bg-[#111a2a] dark:text-slate-300"
        >
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          All Donation Requests
        </Link>

        <div className="mt-8 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_350px]">
          <div className="min-w-0">
            <div className="relative overflow-hidden rounded-[28px] border border-rose-100 bg-gradient-to-br from-white via-[#fff5f6] to-[#ffe8ed] p-6 shadow-sm sm:p-9 dark:border-white/10 dark:from-[#172033] dark:via-[#211a2a] dark:to-[#301724]">
              <div className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full border border-rose-300/20" />
              <div className="pointer-events-none absolute -right-3 -top-7 size-36 rounded-full border border-rose-300/20" />

              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-[#d71938] dark:border-rose-900/50 dark:bg-white/5 dark:text-rose-300">
                  <span className="size-1.5 rounded-full bg-[#e50920]" />
                  Blood donation request
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                      Blood needed for
                    </p>

                    <h1 className="mt-2 break-words font-heading text-3xl font-black tracking-tight text-[#172033] sm:text-4xl dark:text-white">
                      {reqDoc.recipientName}
                    </h1>

                    <p className="mt-3 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                      <MapPin className="size-4 shrink-0 text-[#e50920]" />
                      {reqDoc.recipientUpazila}, {reqDoc.recipientDistrict}
                    </p>
                  </div>

                  <div className="flex size-24 shrink-0 flex-col items-center justify-center rounded-[25px] border border-rose-200 bg-white shadow-lg shadow-rose-900/5 dark:border-rose-900/40 dark:bg-[#251b29]">
                    <Droplet className="mb-1 size-6 fill-[#e50920] text-[#e50920]" />
                    <span className="font-heading text-2xl font-black text-[#e50920]">
                      {reqDoc.bloodGroup}
                    </span>
                    <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-slate-400">
                      Blood group
                    </span>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-rose-200/60 pt-5 dark:border-white/10">
                  <StatusBadge status={reqDoc.status} />

                  {reqDoc.status === "pending" ? (
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                      <span className="size-2 rounded-full bg-amber-500" />
                      Waiting for a donor
                    </span>
                  ) : reqDoc.status === "inprogress" ? (
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-300">
                      <span className="size-2 rounded-full bg-sky-500" />
                      Donor is connected
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {err ? (
              <div className="mt-5">
                <ErrorBanner message={err} />
              </div>
            ) : null}

            {done ? (
              <div className="mt-5">
                <SuccessBanner message={done} />
              </div>
            ) : null}

            <section className="mt-6 rounded-[26px] border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7 dark:border-white/[0.08] dark:bg-[#111a2a]">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-[#e50920] dark:bg-rose-950/40 dark:text-rose-300">
                  <Info className="size-5" />
                </div>

                <div>
                  <h2 className="font-heading text-lg font-extrabold">
                    Request Information
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Details provided by the requester
                  </p>
                </div>
              </div>

              <dl className="mt-6 grid gap-3 sm:grid-cols-2">
                {rows.map(([label, value]) => (
                  <div
                    key={label}
                    className="min-w-0 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 dark:border-white/[0.06] dark:bg-white/[0.025]"
                  >
                    <dt className="text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400">
                      {label}
                    </dt>
                    <dd className="mt-2 break-words text-sm font-semibold text-[#172033] dark:text-slate-100">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="mt-6 rounded-[26px] border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7 dark:border-white/[0.08] dark:bg-[#111a2a]">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-[#e50920] dark:bg-rose-950/40 dark:text-rose-300">
                  <HeartHandshake className="size-5" />
                </div>

                <div>
                  <h2 className="font-heading text-lg font-extrabold">
                    Request Message
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Additional information from the requester
                  </p>
                </div>
              </div>

              <p className="mt-5 whitespace-pre-wrap break-words rounded-2xl bg-slate-50 p-5 text-sm leading-7 text-slate-600 dark:bg-white/[0.035] dark:text-slate-300">
                {reqDoc.requestMessage || "No additional message provided."}
              </p>
            </section>

            {reqDoc.status === "inprogress" && reqDoc.donor ? (
              <section className="mt-6 rounded-[26px] border border-sky-100 bg-sky-50/80 p-6 dark:border-sky-900/40 dark:bg-sky-950/20">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-white text-sky-700 shadow-sm dark:bg-sky-900/30 dark:text-sky-300">
                    <CheckCircle2 className="size-5" />
                  </div>

                  <div>
                    <h2 className="font-heading font-extrabold text-sky-950 dark:text-sky-200">
                      Donor Connected
                    </h2>
                    <p className="mt-0.5 text-xs text-sky-700 dark:text-sky-300">
                      Someone has taken responsibility for this request.
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <InfoItem
                    icon={<UserRound className="size-4" />}
                    label="Donor name"
                    value={reqDoc.donor.name}
                  />

                  <InfoItem
                    icon={<Mail className="size-4" />}
                    label="Donor email"
                    value={reqDoc.donor.email}
                  />
                </div>
              </section>
            ) : null}
          </div>

          <aside className="lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#111a2a]">
              <div className="bg-gradient-to-br from-[#e50920] to-[#a90020] p-6 text-white">
                <div className="flex size-11 items-center justify-center rounded-xl border border-white/20 bg-white/10">
                  <Droplet className="size-6 fill-white" />
                </div>

                <h2 className="mt-5 font-heading text-xl font-black">
                  Be someone&apos;s hope.
                </h2>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Your decision to donate blood can make a meaningful
                  difference in someone&apos;s life.
                </p>
              </div>

              <div className="space-y-5 p-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[#e50920] dark:bg-rose-950/40 dark:text-rose-300">
                      <Building2 className="size-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Hospital
                      </p>
                      <p className="mt-1 break-words text-sm font-bold">
                        {reqDoc.hospitalName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[#e50920] dark:bg-rose-950/40 dark:text-rose-300">
                      <MapPinned className="size-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Location
                      </p>
                      <p className="mt-1 break-words text-sm font-bold">
                        {reqDoc.recipientUpazila}, {reqDoc.recipientDistrict}
                      </p>

                      {reqDoc.fullAddress ? (
                        <p className="mt-1 break-words text-xs leading-5 text-slate-500 dark:text-slate-400">
                          {reqDoc.fullAddress}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[#e50920] dark:bg-rose-950/40 dark:text-rose-300">
                      <CalendarDays className="size-4" />
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Donation date
                      </p>
                      <p className="mt-1 text-sm font-bold">
                        {reqDoc.donationDate}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-[#e50920] dark:bg-rose-950/40 dark:text-rose-300">
                      <Clock3 className="size-4" />
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Donation time
                      </p>
                      <p className="mt-1 text-sm font-bold">
                        {reqDoc.donationTime}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5 dark:border-white/[0.08]">
                  {reqDoc.status === "pending" && own ? (
                    <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4 dark:border-amber-900/30 dark:bg-amber-950/20">
                      <p className="text-sm font-bold text-amber-800 dark:text-amber-300">
                        This is your own request.
                      </p>
                      <p className="mt-1 text-xs leading-5 text-amber-700 dark:text-amber-400">
                        Another eligible donor needs to claim this request.
                      </p>
                    </div>
                  ) : reqDoc.status === "pending" && blocked ? (
                    <div className="rounded-2xl border border-red-100 bg-red-50 p-4 dark:border-red-900/30 dark:bg-red-950/20">
                      <p className="text-sm font-bold text-red-700 dark:text-red-300">
                        Account blocked
                      </p>
                      <p className="mt-1 text-xs leading-5 text-red-600 dark:text-red-400">
                        Your account is blocked, so you cannot claim donations.
                      </p>
                    </div>
                  ) : reqDoc.status === "pending" && !canDonate ? (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                      <p className="text-sm font-bold">
                        Donor access required
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        Only donors and admins can claim donation requests.
                      </p>
                    </div>
                  ) : reqDoc.status === "pending" ? (
                    <Button
                      onClick={() => setModal(true)}
                      disabled={blocked || own || !canDonate}
                      className="h-12 w-full rounded-xl bg-[#e50920] font-bold text-white shadow-lg shadow-red-200/40 hover:bg-[#c9081b] dark:shadow-none"
                    >
                      <Droplet className="mr-2 size-4" />
                      Donate for this request
                      <ArrowLeft className="ml-auto size-4 rotate-180" />
                    </Button>
                  ) : (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                      <p className="text-sm font-bold">
                        {reqDoc.status === "inprogress"
                          ? "Donor already connected"
                          : "Request is no longer pending"}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                        This request is not currently available for a new claim.
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 dark:bg-white/[0.035]">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <p className="text-[11px] leading-5 text-slate-500 dark:text-slate-400">
                    Please verify the details and coordinate responsibly before
                    donating.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Modal
        open={modal}
        title="Confirm Blood Donation"
        onClose={() => {
          if (!busy) setModal(false);
        }}
      >
        <p className="text-sm leading-6 text-muted-foreground">
          Confirm that you will donate for{" "}
          <strong className="text-foreground">{reqDoc.recipientName}</strong>{" "}
          ({reqDoc.bloodGroup}) at {reqDoc.hospitalName}.
        </p>

        <div className="mt-5 space-y-4">
          <Field label="Donor name" htmlFor="dn-name">
            <input
              id="dn-name"
              readOnly
              value={profile.name}
              className={cn(inputCls, readOnlyCls)}
            />
          </Field>

          <Field label="Donor email" htmlFor="dn-email">
            <input
              id="dn-email"
              readOnly
              value={profile.email}
              className={cn(inputCls, readOnlyCls)}
            />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setModal(false)}
              disabled={busy}
            >
              Cancel
            </Button>

            <Button
              onClick={confirm}
              disabled={busy || blocked || own || !canDonate}
            >
              {busy ? "Confirming…" : "Confirm Donation"}
            </Button>
          </div>
        </div>
      </Modal>
    </main>
  );
}
