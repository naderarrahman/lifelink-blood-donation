"use client";
import { useState } from "react";
import {api, errMsg } from "@/lib/api";
import { ErrorBanner, Field, SuccessBanner, inputCls } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState("");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <form className="space-y-4" noValidate onSubmit={async (e) => {
      e.preventDefault(); setErr(""); setOk(""); setBusy(true);
      try {
        await api.publicPost("/api/contact", form);
        const msg = "Thank you — your message has been received. We will reply soon.";
        setOk(msg);
        toast.success("Message sent! We will reply soon.");
        setForm({ name: "", email: "", message: "" });
      } catch (ex) {
        const msg = errMsg(ex, "Could not send your message.");
        setErr(msg);
        toast.error(msg);
      } finally { setBusy(false); }
    }}>
      {err ? <ErrorBanner message={err} /> : null}{ok ? <SuccessBanner message={ok} /> : null}
      <Field label="Name" htmlFor="contact-name"><input id="contact-name" required value={form.name} onChange={set("name")} className={inputCls} placeholder="Your name" /></Field>
      <Field label="Email" htmlFor="contact-email"><input id="contact-email" type="email" required value={form.email} onChange={set("email")} className={inputCls} placeholder="you@example.com" /></Field>
      <Field label="Message" htmlFor="contact-message"><textarea id="contact-message" required rows={4} value={form.message} onChange={set("message")} className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="How can we help?" /></Field>
      <Button type="submit" disabled={busy} className="w-full sm:w-auto">{busy ? "Sending…" : "Send Message"}</Button>
    </form>
  );
}
