import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { LINKS } from "../lib/content";
import { LANGS, useLang } from "../lib/i18n";

/** English / हिन्दी / తెలుగు. Full names on wide screens, short ones on phones. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useLang();
  return (
    <div role="group" aria-label={t.meta.language} className={`inline-flex rounded-full border border-mist bg-white p-[3px] ${className}`}>
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          title={l.name}
          aria-label={l.name}
          aria-pressed={lang === l.code}
          onClick={() => setLang(l.code)}
          className={`rounded-full px-2.5 py-1.5 text-[13px] font-semibold leading-none transition-colors md:px-3 ${
            lang === l.code ? "bg-ink text-white" : "text-slate hover:bg-paper hover:text-ink"
          }`}
        >
          <span className="hidden 2xl:inline">{l.name}</span>
          <span className="2xl:hidden" aria-hidden>{l.short}</span>
        </button>
      ))}
    </div>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  const { t } = useLang();
  return (
    <a href="#top" className="flex shrink-0 items-center gap-2.5" aria-label={t.nav.home}>
      <img src="/landing/brand/civicai-mark.webp" alt="" width={30} height={36} className="h-9 w-auto" />
      <span className="leading-none">
        <span className={`block text-[19px] font-bold tracking-[-0.03em] ${light ? "text-white" : "text-ink"}`}>
          Civic<span className="dawn-text">AI</span>
        </span>
        <span className={`block whitespace-nowrap text-[10px] font-medium tracking-[0.08em] ${light ? "text-white/60" : "text-fog"}`}>by NagarSeva</span>
      </span>
    </a>
  );
}

export default function Nav() {
  const { t } = useLang();
  const items = [
    { href: "#how", label: t.nav.how },
    { href: "#routing", label: t.nav.routing },
    { href: "#trust", label: t.nav.trust },
    { href: "#departments", label: t.nav.departments },
  ];
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6">
      <nav
        className={`mx-auto flex max-w-[1400px] items-center justify-between rounded-full px-3 py-2 transition-all duration-500 md:px-4 ${
          scrolled ? "border border-mist bg-chalk/80 shadow-[0_10px_30px_-18px_rgba(11,23,51,.35)] backdrop-blur-xl" : "border border-transparent"
        }`}
      >
        <Wordmark />
        <ul className="hidden items-center gap-1 xl:flex">
          {items.map((i) => (
            <li key={i.href}>
              <a href={i.href} className="rounded-full px-4 py-2 text-[14px] font-medium text-slate transition-colors hover:bg-white hover:text-ink">
                {i.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <LangSwitch />
          <a href={LINKS.staff} className="hidden rounded-full px-4 py-2 text-[14px] font-medium text-slate hover:text-ink xl:block">
            {t.nav.staff}
          </a>
          <a href={LINKS.report} className="whitespace-nowrap rounded-full bg-ink px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-cobalt sm:px-5">
            {t.nav.report}<span className="hidden sm:inline">{t.nav.reportRest}</span>
          </a>
          <button
            className="grid size-10 place-items-center rounded-full text-ink xl:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? t.nav.close : t.nav.open}
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-auto mt-2 max-w-[1400px] rounded-3xl border border-mist bg-chalk/95 p-3 shadow-xl backdrop-blur-xl xl:hidden"
          >
            {[...items, { href: LINKS.track, label: t.nav.track }, { href: LINKS.staff, label: t.nav.staff }].map((i) => (
              <a key={i.href} href={i.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-[16px] font-medium text-ink hover:bg-white">
                {i.label}
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
