"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HandCoins } from "lucide-react";
import { api, errMsg } from "@/lib/api";
import { useRequireAuth } from "@/components/hooks";
import { ErrorBanner, Field, Modal, Spinner, SuccessBanner, inputCls } from "@/components/ui";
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
  // Captured once on arrival so the cancelled notice survives the URL cleanup replace (F09-02/S4).
  const [cancelledOnArrival] = useState(() => params.get("payment") === "cancelled");
  const [modal, setModal] = useState(false);
  const [amount, setAmount] = useState("10");
  const [busy, setBusy] = useState(false);
  const applyList = (d: FundingList) => { setItems(d.items); setTotal(d.total); };
  const load = useCallback(async () => {
    try { applyList(await api.get<FundingList>("/api/funding")); } catch (e) { setErr(errMsg(e, "Could not load funding.")); }
    finally { setLoading(false); }
  }, []);
  // Verify a completed checkout if we returned from Stripe (webhook may lag).
  useEffect(() => {
    if (!profile) return;
    const sessionId = params.get("session_id");
    if (params.get("payment") === "success" && sessionId) {
      api.post("/api/funding/verify", { sessionId })
        .then(() => {
          setNote("Thank you! Your contribution has been verified and recorded.");
          toast.success("Thank you! Your contribution has been verified.");
        })
        .catch((e) => {
          const msg = errMsg(e, "Payment returned — verification is pending.");
          setNote(msg);
          toast.error(msg);
        })
        .finally(() => { router.replace("/funding"); load(); });
    } else if (params.get("payment") === "cancelled") {
      // Notice derives from cancelledOnArrival state, so it persists after the URL is cleaned.
      toast.info("Payment cancelled — no charge was made.");
      router.replace("/funding");
      api.get<FundingList>("/api/funding")
        .then(applyList)
        .catch((e) => setErr(errMsg(e, "Could not load funding.")))
        .finally(() => setLoading(false));
    }
    else {
      api.get<FundingList>("/api/funding")
        .then(applyList)
        .catch((e) => setErr(errMsg(e, "Could not load funding.")))
        .finally(() => setLoading(false));
    }
  }, [profile?.id]); // eslint-disable-line
  if (!ready || !profile) return <Spinner label="Checking your session…" />;
  const give = async () => {
    setBusy(true); setErr("");
    try {
      const r = await api.post<{ url: string }>("/api/funding/checkout", { amount: Number(amount) });
      if (r.url) window.location.href = r.url; else throw new Error("Stripe did not return a checkout URL.");
    } catch (e) {
      const msg = errMsg(e, "Could not start payment.");
      setErr(msg);
      toast.error(msg);
    } finally { setBusy(false); }
  };
  const displayNote = note || (cancelledOnArrival ? "Payment cancelled — no charge was made." : "");
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="font-heading text-3xl font-extrabold">Funding</h1><p className="mt-1 text-muted-foreground">Verified contributions supporting LifeLink operations.</p></div>
        <Button onClick={() => setModal(true)}><HandCoins className="size-4" aria-hidden /> Give Fund</Button>
      </div>
      {displayNote ? <div className="mt-4"><SuccessBanner message={displayNote} /></div> : null}
      {err ? <div className="mt-4"><ErrorBanner message={err} /></div> : null}
      <p className="mt-6 text-sm text-muted-foreground">Total verified funding: <strong className="tabular-nums text-foreground">${total.toFixed(2)}</strong></p>
      <div className="mt-4">{loading ? <Spinner label="Loading funding…" /> : items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">No verified funding yet. Be the first to give.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead><tr className="bg-secondary text-xs font-semibold uppercase tracking-wide text-muted-foreground"><th className="px-4 py-3">Contributor</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Date</th></tr></thead>
            <tbody>{items.map((f) => <tr key={f.id} className="border-t border-border hover:bg-[#FAF8F5]"><td className="px-4 py-3 font-medium">{f.userName}</td><td className="px-4 py-3 tabular-nums">${f.amount.toFixed(2)}</td><td className="px-4 py-3 tabular-nums">{new Date(f.date).toLocaleDateString()}</td></tr>)}</tbody>
          </table>
        </div>
      )}</div>
      <Modal open={modal} title="Give Fund" onClose={() => setModal(false)}>
        <p className="text-sm text-muted-foreground">You will be redirected to Stripe Test Mode checkout. Use a test card such as 4242 4242 4242 4242. Funding is recorded only after payment verification.</p>
        <div className="mt-4 space-y-4">
          <Field label="Amount (USD)" htmlFor="fund-amount"><input id="fund-amount" type="number" min={1} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} /></Field>
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setModal(false)}>Cancel</Button><Button onClick={give} disabled={busy || Number(amount) < 1}>{busy ? "Redirecting…" : "Continue to Stripe"}</Button></div>
        </div>
      </Modal>
    </div>
  );
}

export function FundingClient() {
  return <Suspense fallback={<Spinner label="Loading funding…" />}><FundingInner /></Suspense>;
}
