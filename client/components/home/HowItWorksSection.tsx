import { ArrowRight, HeartHandshake, Search, UserPlus } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: UserPlus,
    title: "Join the community",
    description:
      "Create your account and add your blood group and location to become part of the LifeLink community.",
  },
  {
    number: "02",
    icon: Search,
    title: "Find or respond",
    description:
      "Explore donation requests or search for donors by blood group and location.",
  },
  {
    number: "03",
    icon: HeartHandshake,
    title: "Make an impact",
    description:
      "Connect with the requester, coordinate your donation and help someone in need.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="bg-[#f8fafc] px-4 py-20 dark:bg-[#0d1422] sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#e50920]">
            Simple process
          </span>

          <h2 className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-[#172033] dark:text-white sm:text-4xl">
            How LifeLink works
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-500 dark:text-slate-400 sm:text-base">
            Getting involved is simple. A few steps can help connect people
            who need blood with people who are ready to donate.
          </p>
        </div>

        <div className="relative mt-14 grid gap-5 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-10 hidden border-t-2 border-dashed border-rose-200 dark:border-rose-500/20 md:block" />

          {STEPS.map((step) => {
            const Icon = step.icon;

            return (
              <article
                key={step.number}
                className="relative rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-rose-200 hover:shadow-xl hover:shadow-slate-900/5 dark:border-white/10 dark:bg-[#172033]"
              >
                <div className="relative z-10 flex items-center justify-between">
                  <span className="flex size-16 items-center justify-center rounded-2xl border-4 border-white bg-[#e50920] text-white shadow-lg shadow-red-600/20 dark:border-[#172033]">
                    <Icon className="size-7" />
                  </span>

                  <span className="font-heading text-4xl font-extrabold text-slate-100 dark:text-white/10">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-7 font-heading text-xl font-bold text-[#172033] dark:text-white">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
                  {step.description}
                </p>

                <div className="mt-7 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#e50920]">
                  Step {step.number}
                  <ArrowRight className="size-3.5" />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}