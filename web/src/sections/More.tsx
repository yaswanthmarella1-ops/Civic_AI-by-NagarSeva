import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowLeftRight, BellRing, ClipboardList, Eye, FileClock, Fingerprint, Languages, LockKeyhole, Timer, Users, WifiOff } from "lucide-react";
import { GhostLink, PrimaryLink, Reveal, SectionHeader, Serif, StatusDot, ease } from "../components/ui";
import { LINKS } from "../lib/content";
import { useLang } from "../lib/i18n";
import { Wordmark } from "./Nav";

export function Marquee() {
  const { t } = useLang();
  const row = [...t.categories, ...t.categories];
  return (
    <section aria-label={t.categoriesLabel} className="relative overflow-hidden border-y border-mist bg-chalk py-6">
      <div className="flex w-max animate-[marquee_48s_linear_infinite] gap-3 hover:[animation-play-state:paused]">
        {row.map((c, i) => (
          <span key={i} className="flex items-center gap-3 whitespace-nowrap text-2xl font-medium tracking-[-0.02em] text-slate md:text-3xl">
            {c}
            <span className="text-cobalt">✦</span>
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-chalk" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-chalk" />
    </section>
  );
}

// Text for these cards is in i18n.tsx (trust.items), in the same order.
const TRUST_ICONS = [Fingerprint, LockKeyhole, Users, FileClock, Eye];

export function Trust() {
  const { t } = useLang();
  return (
    <section id="trust" className="mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-40">
      <SectionHeader index="02" crumb={t.trust.crumb} title={<>{t.trust.title[0]}<Serif className="text-teal">{t.trust.title[1]}</Serif>{t.trust.title[2]}</>}>
        {t.trust.lead}
      </SectionHeader>
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {t.trust.items.map((item, i) => {
          const Icon = TRUST_ICONS[i];
          return (
            <Reveal key={i} delay={i * 0.06} className={`group relative overflow-hidden rounded-[28px] border border-mist bg-chalk p-7 transition-shadow duration-500 hover:shadow-[0_30px_60px_-35px_rgba(11,23,51,.35)] ${i === 0 ? "md:col-span-2" : ""}`}>
              <div className="grid size-11 place-items-center rounded-2xl bg-cobalt-soft text-cobalt transition-colors duration-500 group-hover:bg-cobalt group-hover:text-white">
                <Icon className="size-5" />
              </div>
              <h3 className="mt-6 text-xl font-semibold tracking-[-0.02em] text-ink">{item.title}</h3>
              <p className="mt-2 leading-relaxed text-slate">{item.body}</p>
              {i === 0 && (
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <span className="rounded-xl border border-mist bg-paper px-4 py-2.5 font-mono text-[15px] tracking-[0.2em] text-fog">•••• •••• ••••</span>
                  <span className="text-fog">→</span>
                  <span className="rounded-full bg-leaf-soft px-4 py-2 text-[14px] font-semibold text-[#3D7F22]">{t.trust.verified}</span>
                </div>
              )}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

// Example rows and features: text in i18n.tsx (depDesk.rows / depDesk.features), in the same order.
const SAMPLE_ROWS = [
  { id: "GRV-2026-11-000131", dot: "#F2683A" },
  { id: "GRV-2026-11-000127", dot: "#1B4DDB" },
  { id: "GRV-2026-11-000119", dot: "#1B4DDB" },
  { id: "GRV-2026-11-000102", dot: "#5DB33A" },
];
const KPI = [
  { v: "12", c: "#F2683A" },
  { v: "3", c: "#C2412A" },
  { v: "18", c: "#1B4DDB" },
  { v: "41", c: "#5DB33A" },
];
const FEATURE_ICONS = [ClipboardList, Timer, ArrowLeftRight, BellRing];

export function Departments() {
  const { t } = useLang();
  const d = t.depDesk;
  return (
    <section id="departments" className="relative overflow-hidden border-t border-mist bg-chalk py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHeader index="03" crumb={d.crumb} title={<>{d.title[0]}<Serif className="text-cobalt">{d.title[1]}</Serif>{d.title[2]}</>}>
          {d.lead}
        </SectionHeader>

        <div className="mt-16 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <Reveal className="relative">
            <div className="absolute -inset-6 rounded-[40px] bg-[radial-gradient(ellipse_at_top_left,rgba(27,77,219,.12),transparent_60%)]" />
            <div className="relative overflow-hidden rounded-[24px] border border-mist bg-white shadow-[0_50px_100px_-50px_rgba(11,23,51,.45)]">
              <div className="flex items-center justify-between border-b border-mist bg-paper px-5 py-3">
                <div className="flex gap-1.5">
                  <span className="size-2.5 rounded-full bg-haze" />
                  <span className="size-2.5 rounded-full bg-haze" />
                  <span className="size-2.5 rounded-full bg-haze" />
                </div>
                <span className="text-[12px] font-medium text-fog">{d.desk}</span>
                <span className="rounded-full bg-mist px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fog">{d.example}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
                {KPI.map((k, n) => (
                  <motion.div
                    key={n}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease, delay: 0.2 + n * 0.08 }}
                    className="rounded-2xl border border-mist p-3.5"
                  >
                    <div className="flex items-center gap-2 text-[12px] text-fog">
                      <span className="size-2 rounded-full" style={{ background: k.c }} />
                      {d.kpis[n]}
                    </div>
                    <div className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-ink">{k.v}</div>
                  </motion.div>
                ))}
              </div>
              <div className="overflow-x-auto px-5 pb-5">
                <table className="w-full min-w-[520px] text-left text-[13px]">
                  <thead className="text-[11px] uppercase tracking-wider text-fog">
                    <tr>
                      {d.cols.map((c) => (
                        <th key={c} className="pb-2 font-medium">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {SAMPLE_ROWS.map((r, n) => (
                      <motion.tr
                        key={r.id}
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 + n * 0.08 }}
                        className={`border-t border-mist ${n === 1 ? "bg-cobalt-soft/50" : ""}`}
                      >
                        <td className="py-2.5 font-mono text-[11.5px] text-slate">{r.id}</td>
                        <td className="py-2.5 font-medium text-ink">{d.rows[n].what}</td>
                        <td className="py-2.5 text-slate">{d.rows[n].sev}</td>
                        <td className="py-2.5">
                          <span className="inline-flex items-center gap-1.5 text-ink">
                            <StatusDot color={r.dot} />
                            {d.rows[n].status}
                          </span>
                        </td>
                        <td className={`py-2.5 ${n === 1 ? "font-semibold text-[#C2412A]" : "text-slate"}`}>{d.rows[n].sla}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>

          <ul className="space-y-2">
            {d.features.map((f, i) => {
              const Icon = FEATURE_ICONS[i];
              return (
                <Reveal key={i} delay={i * 0.08}>
                  <li className="flex gap-4 rounded-2xl p-4 transition-colors hover:bg-paper">
                    <Icon className="mt-0.5 size-5 shrink-0 text-cobalt" />
                    <div>
                      <b className="block text-[17px] font-semibold text-ink">{f.t}</b>
                      <span className="text-slate">{f.s}</span>
                    </div>
                  </li>
                </Reveal>
              );
            })}
            <Reveal delay={0.4} className="pt-4 pl-4">
              <GhostLink href={LINKS.staff}>{d.staff}</GhostLink>
            </Reveal>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function MobileApp() {
  const { t } = useLang();
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-40">
      <SectionHeader index="04" crumb={t.app.crumb} title={<>{t.app.title[0]}<Serif className="text-teal">{t.app.title[1]}</Serif>{t.app.title[2]}</>} />
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        <Reveal className="rounded-[28px] bg-ink p-8 text-white md:col-span-2">
          <Languages className="size-6 text-[#7FE3CF]" />
          <div className="mt-8 flex flex-wrap items-baseline gap-x-8 gap-y-2 text-5xl font-semibold tracking-[-0.03em] md:text-7xl">
            <span>English</span>
            <span className="text-white/70">हिन्दी</span>
            <span className="dawn-text">తెలుగు</span>
          </div>
          <p className="mt-8 max-w-lg text-white/65">{t.app.body}</p>
        </Reveal>
        <Reveal delay={0.1} className="rounded-[28px] border border-mist bg-chalk p-8">
          <WifiOff className="size-6 text-cobalt" />
          <h3 className="mt-8 text-2xl font-semibold tracking-[-0.02em] text-ink">{t.app.offlineT}</h3>
          <p className="mt-3 leading-relaxed text-slate">{t.app.offlineB}</p>
        </Reveal>
      </div>
    </section>
  );
}

export function FinalCta() {
  const { t } = useLang();
  // gentle 3D tilt that follows the pointer
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 120, damping: 16 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-11, 11]), { stiffness: 120, damping: 16 });
  const glareX = useTransform(mx, [-0.5, 0.5], ["20%", "80%"]);
  const glareY = useTransform(my, [-0.5, 0.5], ["10%", "70%"]);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,.75), transparent 55%)`;

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const chips = [
    { label: t.states.reported, color: "#F2683A", cls: "left-[-2%] top-[18%]", d: 0 },
    { label: t.states.tracking, color: "#1B4DDB", cls: "right-[-4%] top-[42%]", d: 0.8 },
    { label: t.states.resolved, color: "#5DB33A", cls: "bottom-[12%] left-[6%]", d: 1.6 },
  ];

  return (
    <section className="px-3 pb-3 md:px-6 md:pb-6">
      <div className="relative overflow-hidden rounded-[36px] border border-mist bg-chalk px-6 py-20 md:px-16 md:py-24">
        {/* aurora */}
        <div className="absolute -left-[10%] -top-[30%] size-[70%] rounded-full bg-[radial-gradient(circle,rgba(27,77,219,.20),transparent_62%)] blur-2xl" />
        <div className="absolute -bottom-[35%] right-[-5%] size-[70%] rounded-full bg-[radial-gradient(circle,rgba(14,159,135,.20),transparent_60%)] blur-2xl" />
        <div className="absolute right-[25%] top-[10%] size-[35%] rounded-full bg-[radial-gradient(circle,rgba(93,179,58,.14),transparent_60%)] blur-2xl" />
        <div className="hairline-grid absolute inset-0 [mask-image:radial-gradient(ellipse_60%_70%_at_75%_50%,black,transparent)]" />
        <div className="grain absolute inset-0 opacity-40" />

        <div className="relative grid items-center gap-14 md:grid-cols-[1.1fr_1fr]">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.2em] text-cobalt">
              <span className="size-1.5 rounded-full bg-cobalt" /> {t.cta.badge}
            </p>
            <h2 className="mt-6 text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.04em] text-ink md:text-7xl">
              {t.cta.title[0]}<Serif className="dawn-text pr-1">{t.cta.title[1]}</Serif>{t.cta.title[2]}
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-slate">{t.cta.lead}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <PrimaryLink href={LINKS.report}>{t.cta.report}</PrimaryLink>
              <GhostLink href={LINKS.track}>{t.cta.track}</GhostLink>
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[460px] [perspective:1200px]" onPointerMove={onMove} onPointerLeave={onLeave}>
            {/* slow colour halo behind the glass */}
            <div
              aria-hidden
              className="absolute inset-[3%] rounded-full opacity-60 blur-3xl"
              style={{ background: "conic-gradient(from 0deg, #1B4DDB, #4DA8F0, #0E9F87, #5DB33A, #1B4DDB)", animation: "orbit 22s linear infinite" }}
            />
            <motion.div
              style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
              initial={{ opacity: 0, y: 40, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease }}
              className="absolute inset-[9%] grid place-items-center rounded-[48px] border border-white/90 bg-white/50 shadow-[0_50px_90px_-45px_rgba(11,23,51,.55),inset_0_1px_0_rgba(255,255,255,1),inset_0_-30px_60px_-40px_rgba(27,77,219,.25)] backdrop-blur-2xl"
            >
              <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[48px]" style={{ background: glare }} />
              <div aria-hidden className="pointer-events-none absolute inset-x-6 top-3 h-1/3 rounded-t-[40px] bg-gradient-to-b from-white/80 to-transparent" />
              <img
                src="/landing/brand/civicai-mark-hd.webp"
                alt={t.cta.logo}
                width={991}
                height={1200}
                loading="lazy"
                decoding="async"
                className="relative w-[62%] select-none [transform:translateZ(60px)]"
                draggable={false}
              />
            </motion.div>

            {chips.map((c) => (
              <motion.span
                key={c.label}
                aria-hidden
                className={`absolute ${c.cls} flex items-center gap-2 rounded-full border border-white/90 bg-white/70 px-3.5 py-2 text-[13px] font-semibold text-ink shadow-[0_12px_30px_-14px_rgba(11,23,51,.4)] backdrop-blur-xl`}
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: c.d }}
              >
                <span className="size-2.5 rounded-full" style={{ background: c.color }} />
                {c.label}
              </motion.span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { t } = useLang();
  const f = t.footer;
  return (
    <footer className="mx-auto max-w-[1400px] px-5 pb-10 pt-16 md:px-10">
      <div className="flex flex-col justify-between gap-10 md:flex-row">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs font-serif text-xl italic text-slate">{f.tagline}</p>
        </div>
        <div className="grid grid-cols-2 gap-10 text-[14px] sm:grid-cols-3">
          <div>
            <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-fog">{f.citizens}</h4>
            <ul className="space-y-2 text-slate">
              <li><a className="hover:text-ink" href={LINKS.report}>{f.report}</a></li>
              <li><a className="hover:text-ink" href={LINKS.track}>{f.track}</a></li>
              <li><a className="hover:text-ink" href="#trust">{f.privacy}</a></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-fog">{f.staff}</h4>
            <ul className="space-y-2 text-slate">
              <li><a className="hover:text-ink" href={LINKS.staff}>{f.staffLogin}</a></li>
              <li><a className="hover:text-ink" href="#departments">{f.forDepts}</a></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-fog">{f.about}</h4>
            <ul className="space-y-2 text-slate">
              <li><a className="hover:text-ink" href="#how">{f.how}</a></li>
              <li><a className="hover:text-ink" href="#routing">{f.routing}</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="mt-14 flex flex-col justify-between gap-2 border-t border-mist pt-6 text-[13px] text-fog sm:flex-row">
        <span>{f.line}</span>
        <span>{f.demo}</span>
      </div>
    </footer>
  );
}
