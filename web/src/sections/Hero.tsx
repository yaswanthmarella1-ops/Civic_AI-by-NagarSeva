import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Camera, MapPin, MessageSquareText, Sparkles } from "lucide-react";
import { GhostLink, PrimaryLink, Serif, StatusDot, ease } from "../components/ui";
import { LINKS, STATES } from "../lib/content";
import { useLang } from "../lib/i18n";

const CityScene = lazy(() => import("../scene/CityScene"));

export default function Hero() {
  const { t, lang } = useLang();
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Stop rendering the 3D scene when it is off screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] flex-col overflow-hidden md:block" id="top">
      {/* backdrop */}
      <div className="hairline-grid absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_65%_45%,black,transparent)]" />
      <div className="absolute right-[-10%] top-[-10%] size-[70vw] max-w-[1000px] rounded-full bg-[radial-gradient(circle,rgba(77,168,240,.22),transparent_62%)] blur-2xl" />
      <div className="absolute bottom-[-20%] left-[-10%] size-[50vw] rounded-full bg-[radial-gradient(circle,rgba(14,159,135,.12),transparent_60%)] blur-2xl" />

      {/* 3D */}
      <div className={`relative order-2 -mt-4 h-[56svh] w-full md:absolute md:inset-0 md:left-[36%] md:mt-0 md:h-auto xl:left-[34%] transition-[opacity,transform] duration-[1600ms] ease-out-expo ${ready ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}>
        <Suspense fallback={null}>
          <CityScene active={active} onReady={() => setReady(true)} />
        </Suspense>
      </div>

      <motion.div style={{ y: textY, opacity: textOpacity }} className="relative z-10 order-1 mx-auto flex w-full max-w-[1400px] flex-col justify-start px-5 pt-28 md:min-h-[100svh] md:justify-center md:px-10 md:pb-16 md:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease }}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-mist bg-chalk/80 py-1.5 pl-1.5 pr-4 text-[13px] text-slate backdrop-blur"
        >
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-soft px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal">
            <Sparkles className="size-3" /> AI
          </span>
          {t.hero.badge}
        </motion.div>

        <h1 className="mt-7 max-w-[13ch] text-[clamp(2.9rem,7.4vw,7rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-ink">
          {t.hero.words.map((w, i) => (
            <motion.span
              key={`${lang}-${i}`}
              className="mr-[0.22em] inline-block"
              initial={{ opacity: 0, y: "0.6em", filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 1, ease, delay: 0.1 + i * 0.08 }}
            >
              {w}
            </motion.span>
          ))}
          <motion.span
            className="inline-block"
            initial={{ opacity: 0, y: "0.6em", filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1, ease, delay: 0.36 }}
          >
            <Serif className="dawn-text pr-2 text-[1.08em]">{t.hero.em}</Serif>
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.5 }}
          className="mt-7 max-w-md text-[17px] leading-relaxed text-slate md:text-lg"
        >
          {t.hero.lead}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease, delay: 0.62 }}
          className="mt-9 flex flex-wrap items-center gap-3"
        >
          <PrimaryLink href={LINKS.report}>{t.hero.report}</PrimaryLink>
          <GhostLink href={LINKS.track}>{t.hero.track}</GhostLink>
        </motion.div>

        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.9 }}
          className="mt-12 hidden max-w-md grid-cols-3 gap-4 border-t border-mist pt-6 text-[13px] text-slate sm:grid"
        >
          {[MessageSquareText, Camera, MapPin].map((I, n) => (
            <li key={n}>
              <I className="mb-2 size-4 text-cobalt" />
              <b className="block font-semibold text-ink">{t.hero.tips[n].t}</b>
              {t.hero.tips[n].s}
            </li>
          ))}
        </motion.ul>
      </motion.div>

      {/* legend for the 3D story */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease, delay: 1.1 }}
        className="absolute bottom-6 right-5 z-10 flex items-center gap-4 rounded-full border border-mist bg-chalk/85 px-4 py-2.5 text-[12px] font-medium text-slate shadow-sm backdrop-blur md:bottom-10 md:right-10"
        aria-hidden
      >
        {(Object.keys(STATES) as (keyof typeof STATES)[]).map((k) => (
          <span key={k} className="flex items-center gap-2">
            <StatusDot color={STATES[k].color} pulse />
            {t.states[k]}
          </span>
        ))}
      </motion.div>

      <div className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-fog md:flex">
        {t.hero.scroll}
        <span className="relative h-10 w-px overflow-hidden bg-mist">
          <motion.span
            className="absolute left-0 top-0 h-4 w-px bg-ink"
            animate={{ y: [-16, 40] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </div>
    </section>
  );
}
