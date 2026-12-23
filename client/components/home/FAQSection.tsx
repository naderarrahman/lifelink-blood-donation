
import { ChevronDown, HelpCircle, MessageCircle, Sparkles, ArrowUpRight } from "lucide-react";

const FAQS = [
  {
    question: "How can I become a blood donor on LifeLink?",
    answer:
      "Create an account using the registration page. Add your blood group and location to your profile so people can find you when they search for donors.",
  },
  {
    question: "How do I find a blood donor?",
    answer:
      "Visit the Search Donors page, select the required blood group and location, and explore the available donor results.",
  },
  {
    question: "Can I respond to a donation request?",
    answer:
      "Sign in to your account, browse available donation requests and open a request to review its details and available actions.",
  },
  {
    question: "Is LifeLink an emergency medical service?",
    answer:
      "No. LifeLink helps people coordinate blood donation. For a life-threatening emergency, contact the nearest hospital or blood bank directly.",
  },
  {
    question: "Can I browse LifeLink without registering?",
    answer:
      "You can explore public donation requests and search for donors. An account is required for account-specific activities and dashboard features.",
  },
];

export function FAQSection() {
  return (
    <section className="relative overflow-hidden bg-[#fffafa] px-4 py-20 dark:bg-[#111b2d] sm:px-6 lg:px-8 lg:py-28">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 top-20 size-72 rounded-full bg-rose-100/50 blur-3xl dark:bg-rose-900/10" />
      <div className="pointer-events-none absolute -right-32 bottom-0 size-72 rounded-full bg-rose-100/40 blur-3xl dark:bg-rose-900/10" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mb-12 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-rose-100 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#e50920] shadow-sm dark:border-rose-500/20 dark:bg-white/5">
            <HelpCircle className="size-4" />
            Help & Support
          </span>

          <h2 className="mt-5 font-heading text-3xl font-extrabold leading-tight tracking-tight text-[#172033] dark:text-white sm:text-4xl lg:text-5xl">
            Got questions?
            <span className="block text-[#e50920]">
              We&apos;ve got answers.
            </span>
          </h2>

          <p className="mt-4 max-w-lg text-sm leading-7 text-slate-500 dark:text-slate-400 sm:text-base">
            Everything you need to know about donating blood and using
            LifeLink. Find your answer below or get help from our AI Assistant.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.4fr] lg:items-start lg:gap-14">
          {/* Left side */}
          <div className="space-y-5">
            {/* AI Assistant highlight */}
            <div className="relative overflow-hidden rounded-[28px] bg-[#172033] p-7 text-white shadow-xl shadow-slate-900/10 sm:p-8">
              <div className="absolute -right-10 -top-10 size-40 rounded-full border border-white/10" />
              <div className="absolute -right-4 -top-4 size-28 rounded-full border border-white/10" />
              <div className="absolute -bottom-16 -left-10 size-44 rounded-full bg-[#e50920]/20 blur-2xl" />

              <div className="relative">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-[#e50920] shadow-lg shadow-red-900/30">
                  <Sparkles className="size-6 text-white" />
                </div>

                <span className="mt-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-rose-300">
                  <span className="size-1.5 rounded-full bg-rose-400" />
                  LifeLink AI Assistant
                </span>

                <h3 className="mt-3 font-heading text-2xl font-bold leading-snug">
                  Still looking for an answer?
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-300">
                  Ask our AI Assistant about blood donation, finding donors,
                  donation requests and how to use LifeLink.
                </p>

                <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3">
                  <MessageCircle className="size-5 shrink-0 text-rose-300" />
                  <span className="text-xs leading-5 text-slate-300">
                    Have a question? Start a conversation with our AI Assistant.
                  </span>
                </div>

                <p className="mt-5 text-xs leading-5 text-slate-400">
                  Look for the chat button on the page to open the assistant.
                  It can help with general LifeLink questions, but it is not a
                  substitute for medical advice.
                </p>
              </div>
            </div>

            {/* Support note */}
            <div className="flex items-start gap-4 rounded-3xl border border-rose-100 bg-white p-5 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-[#e50920] dark:bg-rose-500/10">
                <HelpCircle className="size-5" />
              </div>
              <div>
                <h4 className="font-heading text-sm font-bold text-[#172033] dark:text-white">
                  Need more help?
                </h4>
                <p className="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">
                  For urgent medical needs, contact a hospital or blood bank
                  directly.
                </p>
              </div>
            </div>
          </div>

          {/* Right side: FAQ accordion */}
          <div className="space-y-3">
            {FAQS.map((faq, index) => (
              <details
                key={faq.question}
                className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all duration-300 open:border-rose-200 open:shadow-lg open:shadow-rose-100/40 dark:border-white/10 dark:bg-[#172033] dark:open:border-rose-500/30 dark:open:shadow-none"
              >
                <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-5 marker:hidden sm:px-6 [&::-webkit-details-marker]:hidden">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#fff1f3] font-heading text-xs font-extrabold text-[#e50920] transition-colors group-open:bg-[#e50920] group-open:text-white dark:bg-rose-500/10">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="flex-1 font-heading text-sm font-bold leading-6 text-[#172033] dark:text-white sm:text-base">
                    {faq.question}
                  </span>

                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-all duration-300 group-open:rotate-180 group-open:border-rose-200 group-open:bg-rose-50 group-open:text-[#e50920] dark:border-white/10 dark:text-slate-400 dark:group-open:border-rose-500/30 dark:group-open:bg-rose-500/10">
                    <ChevronDown className="size-4" />
                  </span>
                </summary>

                <div className="px-5 pb-5 pl-[4.5rem] sm:px-6 sm:pb-6 sm:pl-[5.5rem]">
                  <div className="border-t border-slate-100 pt-4 dark:border-white/10">
                    <p className="text-sm leading-7 text-slate-500 dark:text-slate-400">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
