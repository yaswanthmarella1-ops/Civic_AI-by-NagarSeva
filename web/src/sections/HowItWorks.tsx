import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Phone, SectionHeader, Serif, ease } from "../components/ui";
import { ReportScreen, ResolveScreen, TrackScreen } from "../components/Screens";
import { STATES } from "../lib/content";
import { useLang } from "../lib/i18n";

// Text for each step is in i18n.tsx (how.steps), in the same order.
const STEPS = [
  { key: "reported", no: "01", screen: <ReportScreen /> },
  { key: "tracking", no: "02", screen: <TrackScreen /> },
  { key: "resolved", no: "03", screen: <ResolveScreen /> },
] as const;

export default function HowItWorks() {
  const { t } = useLang();
  const track = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setStep(Math.min(2, Math.max(0, Math.floor(v * 3)))));

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * ((i + 0.5) / 3), behavior: "smooth" });
  };

  return (
    <section id="how" className="relative">
      <div className="mx-auto max-w-[1400px] px-5 pt-28 md:px-10 md:pt-40">
        <SectionHeader index="01" crumb={t.how.crumb} title={<>{t.how.title[0]}<Serif className="text-cobalt">{t.how.title[1]}</Serif>{t.how.title[2]}</>}>
          {t.how.lead}
        </SectionHeader>
      </div>

      <div ref={track} className="relative h-[300vh]">
        <div className="sticky top-0 flex h-[100svh] items-center">
          <div className="mx-auto grid w-full max-w-[1400px] items-center gap-4 px-5 md:gap-10 md:grid-cols-[1.1fr_1fr] md:px-10">
            <ol className="order-2 space-y-1 md:order-1 md:space-y-2">
              {STEPS.map((s, i) => {
                const on = i === step;
                const color = STATES[s.key].color;
                const text = t.how.steps[i];
                return (
                  <li key={s.key}>
                    <button
                      onClick={() => go(i)}
                      className={`group w-full rounded-3xl px-5 py-3.5 text-left transition-all duration-500 md:p-7 ${on ? "bg-white shadow-[0_20px_50px_-30px_rgba(11,23,51,.35)]" : "hover:bg-white/50"}`}
                      aria-current={on ? "step" : undefined}
                    >
                      <div className="flex items-baseline gap-5">
                        <span className="font-mono text-[13px] font-medium" style={{ color: on ? color : "#7D879B" }}>
                          {s.no}
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <h3 className={`text-3xl font-semibold tracking-[-0.03em] transition-colors md:text-5xl ${on ? "text-ink" : "text-haze"}`}>{text.title}</h3>
                            <span
                              className="h-[3px] rounded-full transition-all duration-700"
                              style={{ width: on ? 48 : 0, background: color }}
                            />
                          </div>
                          <AnimatePresence initial={false}>
                            {on && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.5, ease }}
                                className="overflow-hidden"
                              >
                                <p className="pt-3 text-lg font-semibold text-ink">{text.lead}</p>
                                <p className="mt-1.5 max-w-lg text-[15px] leading-relaxed text-slate md:text-base">{text.body}</p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="relative order-1 flex justify-center md:order-2">
              <div
                className="absolute top-1/2 size-[260px] -translate-y-1/2 rounded-full blur-3xl transition-colors duration-700 md:size-[440px]"
                style={{ background: `radial-gradient(circle, ${STATES[STEPS[step].key].color}33, transparent 65%)` }}
              />
              <div className="absolute top-1/2 size-[230px] -translate-y-1/2 rounded-full border border-dashed border-haze md:size-[380px]" />
              <div className="relative -my-[134px] origin-center scale-[0.55] md:my-0 md:scale-100">
                <Phone>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={step}
                      className="h-[calc(100%-28px)]"
                      initial={{ opacity: 0, y: 24, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -24, scale: 0.98 }}
                      transition={{ duration: 0.5, ease }}
                    >
                      {STEPS[step].screen}
                    </motion.div>
                  </AnimatePresence>
                </Phone>
              </div>
              <div className="absolute -right-2 bottom-[18%] hidden rounded-2xl border border-mist bg-chalk/90 px-4 py-3 shadow-lg backdrop-blur md:block">
                <div className="text-[11px] uppercase tracking-wider text-fog">{t.how.step}</div>
                <div className="text-2xl font-semibold tabular-nums text-ink">
                  {STEPS[step].no}
                  <span className="text-haze"> / 03</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
