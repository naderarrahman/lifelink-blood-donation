"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  UserRound,
  Mail,
  MessageSquareText,
  Send,
  ShieldCheck,
  HeartPulse,
  LoaderCircle,
  Droplet,
  ArrowUpRight,
  Heart,
  MessagesSquare,
  Lightbulb,
  UsersRound,
  CheckCircle2,
} from "lucide-react";

import { api, errMsg } from "@/lib/api";
import { ErrorBanner, SuccessBanner } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

export function ContactForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState("");
  const [err, setErr] = useState("");

  const set =
    (key: keyof typeof form) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((current) => ({
        ...current,
        [key]: event.target.value,
      }));
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setErr("");
    setOk("");
    setBusy(true);

    try {
      await api.publicPost("/api/contact", form);

      const message =
        "Thank you — your message has been received. We will reply soon.";

      setOk(message);
      toast.success("Message sent! We will reply soon.");

      setForm({
        name: "",
        email: "",
        message: "",
      });
    } catch (ex) {
      const message = errMsg(ex, "Could not send your message.");

      setErr(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    "h-[50px] w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-11 pr-4 text-[13px] text-[#172033] outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#E50920] focus:bg-white focus:ring-4 focus:ring-red-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-red-500 dark:focus:ring-red-950/40";

  const labelClass =
    "mb-2 block text-[13px] font-semibold text-[#172033] dark:text-slate-200";

  const iconClass =
    "pointer-events-none absolute left-4 top-1/2 size-[17px] -translate-y-1/2 text-slate-400";

  return (
    <section className="relative overflow-hidden bg-[#F8FAFC] py-16 sm:py-20 lg:py-24 dark:bg-slate-950">
      {/* Background accents */}
      <div className="pointer-events-none absolute -left-40 top-20 size-96 rounded-full bg-rose-100/60 blur-[110px] dark:bg-rose-950/15" />
      <div className="pointer-events-none absolute -right-40 bottom-0 size-96 rounded-full bg-[#FFF0F2] blur-[110px] dark:bg-rose-950/10" />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">

        {/* Section heading */}
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#FFD9DE] bg-[#FFF0F2] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#E50920] dark:border-rose-900/50 dark:bg-rose-950/30">
            <HeartPulse className="size-3.5" />
            We are here for you
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-[#172033] sm:text-4xl lg:text-[42px] dark:text-white">
            Let&apos;s start a{" "}
            <span className="text-[#E50920]">conversation.</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:text-base dark:text-slate-400">
            Have a question, suggestion, or need help? Reach out to us.
            We would love to hear from you.
          </p>
        </div>

        {/* Contact layout */}
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-stretch gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">

          {/* LEFT: Editorial contact panel */}
          <div className="relative flex min-h-[590px] flex-col overflow-hidden rounded-[28px] border border-[#F5DDE1] bg-[#FFF5F6] p-6 sm:p-8 lg:p-10 dark:border-slate-700 dark:bg-slate-900">

            {/* Decorative background shapes */}
            <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full border-[35px] border-[#E50920]/[0.035]" />
            <div className="pointer-events-none absolute -bottom-28 -left-24 size-80 rounded-full bg-[#FFDDE2]/60 blur-3xl dark:bg-rose-950/20" />

            <div className="relative z-10">

              {/* Small label */}
              <div className="mb-7 flex items-center gap-2">
                <span className="h-[2px] w-7 rounded-full bg-[#E50920]" />
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E50920]">
                  A little connection goes a long way
                </span>
              </div>

              {/* Main headline */}
              <h3 className="max-w-md text-[34px] font-extrabold leading-[1.13] tracking-tight text-[#172033] sm:text-[40px] lg:text-[43px] dark:text-white">
                Your voice can make a{" "}
                <span className="relative inline-block text-[#E50920]">
                  difference.
                  <svg
                    viewBox="0 0 220 12"
                    fill="none"
                    className="absolute -bottom-2 left-0 w-full"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 8C53 1 155 1 217 7"
                      stroke="#E50920"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h3>

              <p className="mt-6 max-w-sm text-[13px] leading-7 text-slate-600 dark:text-slate-300">
                Every question, idea, and suggestion helps us build a
                better blood donation community. Tell us what&apos;s on your mind.
              </p>
            </div>

            {/* Unique visual composition */}
            <div className="relative my-8 flex min-h-[210px] flex-1 items-center justify-center">

              {/* Abstract orbit */}
              <div className="absolute size-48 rounded-full border border-[#E50920]/10 sm:size-56" />
              <div className="absolute size-36 rounded-full border border-dashed border-[#E50920]/20 sm:size-44" />
              <div className="absolute size-48 rounded-full bg-[#E50920]/[0.07] blur-3xl sm:size-56" />

              {/* Decorative dots */}
              <span className="absolute left-[17%] top-[20%] size-2 rounded-full bg-[#E50920]/50" />
              <span className="absolute right-[17%] top-[26%] size-3 rounded-full bg-rose-300" />
              <span className="absolute bottom-[18%] left-[24%] size-2 rounded-full bg-[#E50920]/30" />
              <span className="absolute bottom-[22%] right-[23%] size-2 rounded-full bg-rose-400" />

              {/* Main drop */}
              <div className="relative flex size-36 items-center justify-center sm:size-40">
                <Droplet
                  className="size-32 fill-[#E50920] text-[#E50920] drop-shadow-[0_15px_20px_rgba(229,9,32,0.22)] sm:size-36"
                  strokeWidth={1.2}
                />

                <HeartPulse
                  className="absolute size-12 text-white sm:size-14"
                  strokeWidth={2}
                />
              </div>

              {/* Floating message card */}
              <div className="absolute left-0 top-3 flex items-center gap-2.5 rounded-2xl border border-white bg-white/90 px-3 py-2.5 shadow-[0_10px_30px_-15px_rgba(23,32,51,0.2)] backdrop-blur-md dark:border-slate-700 dark:bg-slate-800/90">
                <div className="flex size-8 items-center justify-center rounded-xl bg-[#FFF0F2] text-[#E50920] dark:bg-rose-950/40">
                  <MessagesSquare className="size-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#172033] dark:text-white">
                    Questions?
                  </p>
                  <p className="text-[9px] text-slate-500 dark:text-slate-400">
                    We&apos;re listening
                  </p>
                </div>
              </div>

              {/* Floating heart card */}
              <div className="absolute bottom-3 right-0 flex items-center gap-2.5 rounded-2xl border border-white bg-white/90 px-3 py-2.5 shadow-[0_10px_30px_-15px_rgba(23,32,51,0.2)] backdrop-blur-md dark:border-slate-700 dark:bg-slate-800/90">
                <div className="flex size-8 items-center justify-center rounded-xl bg-rose-50 text-[#E50920] dark:bg-rose-950/40">
                  <Heart className="size-4 fill-current" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#172033] dark:text-white">
                    One community
                  </p>
                  <p className="text-[9px] text-slate-500 dark:text-slate-400">
                    One meaningful mission
                  </p>
                </div>
              </div>
            </div>

            {/* What can you talk about? */}
            <div className="relative z-10 border-t border-[#EFDDE0] pt-6 dark:border-slate-700">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500 dark:text-slate-400">
                We&apos;re happy to hear about
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#E50920] shadow-sm dark:bg-slate-800">
                    <MessageSquareText className="size-4" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#172033] dark:text-slate-200">
                    Questions
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#E50920] shadow-sm dark:bg-slate-800">
                    <Lightbulb className="size-4" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#172033] dark:text-slate-200">
                    Suggestions
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#E50920] shadow-sm dark:bg-slate-800">
                    <UsersRound className="size-4" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#172033] dark:text-slate-200">
                    Feedback
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Contact form */}
          <div className="relative flex flex-col overflow-hidden rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-[0_20px_60px_-30px_rgba(23,32,51,0.15)] sm:p-8 lg:p-9 dark:border-slate-700 dark:bg-slate-900">

            <div className="pointer-events-none absolute -right-16 -top-20 size-48 rounded-full bg-[#FFF0F2] blur-3xl dark:bg-rose-950/20" />

            <div className="relative flex flex-1 flex-col">

              {/* Form heading */}
              <div className="mb-7">
                <div className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-[#FFF0F2] text-[#E50920] dark:bg-rose-950/40">
                  <Mail className="size-5" />
                </div>

                <div className="mb-1 flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-[#E50920]" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E50920]">
                    Get in touch
                  </span>
                </div>

                <h3 className="text-2xl font-extrabold tracking-tight text-[#172033] dark:text-white">
                  Send us a message
                </h3>

                <p className="mt-2 text-[13px] leading-6 text-slate-500 dark:text-slate-400">
                  Fill out the form and let us know how we can help.
                </p>
              </div>

              {/* Feedback */}
              {err && (
                <div className="mb-5">
                  <ErrorBanner message={err} />
                </div>
              )}

              {ok && (
                <div className="mb-5">
                  <SuccessBanner message={ok} />
                </div>
              )}

              {/* Form */}
              <form
                className="flex flex-1 flex-col space-y-5"
                noValidate
                onSubmit={handleSubmit}
              >
                {/* Name */}
                <div>
                  <label htmlFor="contact-name" className={labelClass}>
                    Your name <span className="text-[#E50920]">*</span>
                  </label>

                  <div className="relative">
                    <UserRound className={iconClass} />

                    <input
                      id="contact-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={set("name")}
                      className={inputClass}
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="contact-email" className={labelClass}>
                    Email address <span className="text-[#E50920]">*</span>
                  </label>

                  <div className="relative">
                    <Mail className={iconClass} />

                    <input
                      id="contact-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={set("email")}
                      className={inputClass}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="contact-message" className={labelClass}>
                    Your message <span className="text-[#E50920]">*</span>
                  </label>

                  <div className="relative">
                    <MessageSquareText className="pointer-events-none absolute left-4 top-4 size-[17px] text-slate-400" />

                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      value={form.message}
                      onChange={set("message")}
                      placeholder="Tell us how we can help..."
                      className="min-h-[145px] w-full resize-y rounded-xl border border-slate-200 bg-[#F8FAFC] py-3.5 pl-11 pr-4 text-[13px] leading-relaxed text-[#172033] outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-[#E50920] focus:bg-white focus:ring-4 focus:ring-red-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-red-500 dark:focus:ring-red-950/40"
                    />
                  </div>
                </div>

                {/* Privacy note */}
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-[#F8FAFC] px-3.5 py-3 dark:border-slate-700 dark:bg-slate-800/70">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />

                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    Your information will only be used to respond to your
                    message. We respect your privacy.
                  </p>
                </div>

                {/* Submit */}
                <div className="pt-1">
                  <Button
                    type="submit"
                    disabled={busy}
                    className="group h-12 w-full rounded-xl bg-[#E50920] text-sm font-bold text-white shadow-lg shadow-red-200/40 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#C9081B] hover:shadow-xl hover:shadow-red-200/50 disabled:translate-y-0 disabled:opacity-60 dark:shadow-none"
                  >
                    {busy ? (
                      <>
                        <LoaderCircle className="size-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        Send Message
                        <Send className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </>
                    )}
                  </Button>
                </div>
              </form>

              {/* Footer */}
              <div className="mt-7 flex items-center gap-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#FFF0F2] dark:bg-rose-950/40">
                  <HeartPulse className="size-4 text-[#E50920]" />
                </div>

                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Together, we make every drop count.
                </p>

                <ArrowUpRight className="ml-auto size-4 text-slate-300" />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom trust indicators */}
        <div className="mx-auto mt-9 flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-slate-200/70 pt-6 dark:border-slate-800">
          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <ShieldCheck className="size-4 text-emerald-600" />
            Privacy matters
          </div>

          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <HeartPulse className="size-4 text-[#E50920]" />
            Community focused
          </div>

          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="size-4 text-emerald-600" />
            Here to help
          </div>
        </div>
      </div>
    </section>
  );
}
