"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  HandCoins,
  HeartHandshake,
  LockKeyhole,
  ShieldCheck,
  Wallet,
} from "lucide-react";

import { api, errMsg } from "@/lib/api";
import { useRequireAuth } from "@/components/hooks";
import {
  ErrorBanner,
  Field,
  Modal,
  Spinner,
  SuccessBanner,
  inputCls,
} from "@/components/ui";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { Funding, FundingList } from "@/lib/types";

function FundingInner() {
  const { profile, ready } = useRequireAuth();
  const params = useSearchParams();
  const router = useRouter();

  const [items, setItems] = useState<Funding[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");

  const [cancelledOnArrival] = useState(
    () => params.get("payment") === "cancelled",
  );

  const [modal, setModal] = useState(false);
  const [amount, setAmount] = useState("10");
  const [busy, setBusy] = useState(false);

  const applyList = useCallback((data: FundingList) => {
    setItems(data.items);
    setTotal(data.total);
  }, []);

  const load = useCallback(async () => {
    try {
      const data = await api.get<FundingList>("/api/funding");
      applyList(data);
      setErr("");
    } catch (error) {
      setErr(errMsg(error, "Could not load funding."));
    } finally {
      setLoading(false);
    }
  }, [applyList]);

  const payment = params.get("payment");
  const sessionId = params.get("session_id");

  // Verify completed Stripe checkout or handle cancelled checkout.
  useEffect(() => {
    if (!profile) return;

    let active = true;

    const run = async () => {
      if (payment === "success" && sessionId) {
        try {
          await api.post("/api/funding/verify", { sessionId });

          if (!active) return;

          setNote(
            "Thank you! Your contribution has been verified and recorded.",
          );
          toast.success("Thank you! Your contribution has been verified.");
        } catch (error) {
          if (!active) return;

          const message = errMsg(
            error,
            "Payment returned — verification is pending.",
          );

          setNote(message);
          toast.error(message);
        } finally {
          if (active) {
            router.replace("/funding");
            await load();
          }
        }

        return;
      }

      if (payment === "cancelled") {
        toast.info("Payment cancelled — no charge was made.");
        router.replace("/funding");
      }

      await load();
    };

    void run();

    return () => {
      active = false;
    };
  }, [profile?.id, payment, sessionId, router, load]);

  if (!ready || !profile) {
    return <Spinner label="Checking your session…" />;
  }

  const numericAmount = Number(amount);
  const validAmount =
    Number.isFinite(numericAmount) && numericAmount >= 1;

  const give = async () => {
    if (!validAmount) {
      toast.error("Please enter a valid amount of at least $1.");
      return;
    }

    setBusy(true);
    setErr("");

    try {
      const result = await api.post<{ url: string }>(
        "/api/funding/checkout",
        { amount: numericAmount },
      );

      if (result.url) {
        window.location.href = result.url;
      } else {
        throw new Error("Stripe did not return a checkout URL.");
      }
    } catch (error) {
      const message = errMsg(error, "Could not start payment.");
      setErr(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const displayNote =
    note ||
    (cancelledOnArrival
      ? "Payment cancelled — no charge was made."
      : "");

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:py-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[28px] border border-rose-100 bg-gradient-to-br from-white via-rose-50 to-[#fff0f2] p-6 shadow-sm dark:border-rose-950/50 dark:from-[#172033] dark:via-[#1c263b] dark:to-[#2a1d2b] sm:p-9">
        <div className="pointer-events-none absolute -right-12 -top-16 size-64 rounded-full bg-rose-200/30 blur-3xl dark:bg-rose-500/10" />
        <div className="pointer-events-none absolute -bottom-24 right-36 size-48 rounded-full bg-red-200/30 blur-3xl dark:bg-red-500/10" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#e50920] shadow-sm dark:border-rose-900 dark:bg-white/5 dark:text-rose-300">
              <HeartHandshake className="size-3.5" />
              Support LifeLink
            </div>

            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#172033] dark:text-white sm:text-4xl">
              Every contribution
              <span className="block text-[#e50920]">
                makes a difference.
              </span>
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
              Your support helps LifeLink keep its blood donation community
              running and connect people when every moment matters.
            </p>

            <div className="mt-6">
              <Button
                onClick={() => setModal(true)}
                className="h-12 rounded-xl bg-[#e50920] px-6 font-bold text-white shadow-lg shadow-red-200/50 transition-all hover:-translate-y-0.5 hover:bg-[#c9081b] dark:shadow-none"
              >
                <HandCoins className="mr-2 size-4" />
                Give Fund
                <ArrowUpRight className="ml-2 size-4" />
              </Button>
            </div>
          </div>

          <div className="relative hidden shrink-0 sm:block">
            <div className="flex size-44 items-center justify-center rounded-full border border-rose-200/70 bg-white/70 shadow-inner dark:border-rose-900/60 dark:bg-white/5">
              <div className="flex size-32 items-center justify-center rounded-full bg-gradient-to-br from-[#e50920] to-[#a90016] shadow-xl shadow-red-300/30">
                <HeartHandshake
                  className="size-16 text-white"
                  strokeWidth={1.5}
                />
              </div>
            </div>

            <div className="absolute -bottom-1 -left-8 flex items-center gap-2 rounded-xl border border-rose-100 bg-white px-3 py-2 shadow-lg dark:border-slate-700 dark:bg-[#202b40]">
              <CheckCircle2 className="size-4 text-emerald-500" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Community support
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Payment feedback */}
      {displayNote ? (
        <div>
          <SuccessBanner message={displayNote} />
        </div>
      ) : null}

      {err ? (
        <div>
          <ErrorBanner message={err} />
        </div>
      ) : null}

      {/* Funding summary */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-[#172033] sm:p-6">
          <div className="absolute -right-6 -top-6 size-28 rounded-full bg-rose-50 transition-transform group-hover:scale-110 dark:bg-rose-500/5" />

          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                Total funding
              </p>

              <p className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-[#172033] dark:text-white sm:text-4xl">
                ${total.toFixed(2)}
              </p>

              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Total recorded contributions
              </p>
            </div>

            <div className="flex size-12 items-center justify-center rounded-2xl bg-rose-50 text-[#e50920] dark:bg-rose-500/10 dark:text-rose-300">
              <Wallet className="size-6" />
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-[#172033] sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                Secure contribution
              </p>

              <h2 className="mt-3 font-heading text-xl font-extrabold text-[#172033] dark:text-white">
                Safe Stripe checkout
              </h2>

              <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500 dark:text-slate-400">
                Payments are recorded after successful payment verification.
              </p>
            </div>

            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              <ShieldCheck className="size-6" />
            </div>
          </div>
        </div>
      </section>

      {/* Contributions table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#172033]">
        <div className="border-b border-slate-100 px-5 py-5 dark:border-slate-700 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-[#e50920] dark:bg-rose-500/10 dark:text-rose-300">
              <HandCoins className="size-5" />
            </div>

            <div>
              <h2 className="font-heading text-lg font-extrabold text-[#172033] dark:text-white">
                Recent Contributions
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Contributions supporting the LifeLink community.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-56 items-center justify-center">
            <Spinner label="Loading contributions…" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-[#e50920] dark:bg-rose-500/10 dark:text-rose-300">
              <HandCoins className="size-8" />
            </div>

            <h3 className="mt-5 font-heading text-lg font-bold text-slate-800 dark:text-white">
              No contributions yet
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
              Be the first to support LifeLink and help keep the community
              moving forward.
            </p>

            <Button
              onClick={() => setModal(true)}
              className="mt-5 rounded-xl bg-[#e50920] px-5 font-semibold text-white hover:bg-[#c9081b]"
            >
              <HandCoins className="mr-2 size-4" />
              Give the first fund
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <th className="px-6 py-4">Contributor</th>
                  <th className="px-6 py-4">Contribution</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>

              <tbody>
                {items.map((fund) => (
                  <tr
                    key={fund.id}
                    className="border-t border-slate-100 transition-colors hover:bg-rose-50/40 dark:border-slate-700 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 font-bold text-[#e50920] dark:bg-rose-500/10 dark:text-rose-300">
                          {fund.userName?.charAt(0)?.toUpperCase() || "L"}
                        </div>

                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {fund.userName}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="font-heading text-base font-extrabold tabular-nums text-[#172033] dark:text-white">
                        ${fund.amount.toFixed(2)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <CalendarDays className="size-4" />
                        <span className="tabular-nums">
                          {new Date(fund.date).toLocaleDateString()}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                        <CheckCircle2 className="size-3.5" />
                        Verified
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && items.length > 0 ? (
          <div className="border-t border-slate-100 px-6 py-4 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {items.length} contribution
              {items.length === 1 ? "" : "s"}
            </p>
          </div>
        ) : null}
      </section>

      {/* Payment information */}
      <section className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-700 dark:bg-[#172033]/70 sm:grid-cols-2 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#e50920] shadow-sm dark:bg-slate-800 dark:text-rose-300">
            <LockKeyhole className="size-5" />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">
              Secure payment process
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              You will be redirected to Stripe checkout to complete your
              contribution.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#e50920] shadow-sm dark:bg-slate-800 dark:text-rose-300">
            <CreditCard className="size-5" />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">
              Payment confirmation
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              Contributions are added to the records after successful payment
              verification.
            </p>
          </div>
        </div>
      </section>

      {/* Give fund modal */}
      <Modal
        open={modal}
        title="Give Fund"
        onClose={() => {
          if (!busy) setModal(false);
        }}
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-rose-100 bg-rose-50/70 p-4 dark:border-rose-900/50 dark:bg-rose-500/5">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#e50920] shadow-sm dark:bg-slate-800 dark:text-rose-300">
                <ShieldCheck className="size-5" />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  Secure Stripe checkout
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                  You will be redirected to Stripe Test Mode checkout. Use a
                  test card such as 4242 4242 4242 4242. Funding is recorded
                  only after payment verification.
                </p>
              </div>
            </div>
          </div>

          <Field label="Contribution amount (USD)" htmlFor="fund-amount">
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">
                $
              </span>

              <input
                id="fund-amount"
                type="number"
                min={1}
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className={`${inputCls} pl-9`}
                placeholder="Enter amount"
                disabled={busy}
              />
            </div>
          </Field>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
            <Button
              variant="outline"
              onClick={() => setModal(false)}
              disabled={busy}
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              onClick={give}
              disabled={busy || !validAmount}
              className="rounded-xl bg-[#e50920] px-5 font-bold text-white hover:bg-[#c9081b]"
            >
              {busy ? (
                <>
                  <span className="mr-2 size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Redirecting…
                </>
              ) : (
                <>
                  Continue to Stripe
                  <ArrowUpRight className="ml-2 size-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function FundingClient() {
  return (
    <Suspense fallback={<Spinner label="Loading funding…" />}>
      <FundingInner />
    </Suspense>
  );
}
