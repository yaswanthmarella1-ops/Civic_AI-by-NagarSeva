import { Check, ChevronLeft, MapPin, Mic, RotateCcw, Sparkles } from "lucide-react";
import { useLang } from "../lib/i18n";

/** Little illustrated "photos" so the mockups never depend on stock images. */
export function StreetPhoto({ clean = false, className = "" }: { clean?: boolean; className?: string }) {
  const { t } = useLang();
  return (
    <svg viewBox="0 0 200 140" className={className} role="img" aria-label={clean ? t.screens.photoClean : t.screens.photoDirty}>
      <defs>
        <linearGradient id={`sky${clean}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={clean ? "#BFE0FA" : "#D9DFE6"} />
          <stop offset="1" stopColor={clean ? "#EAF5FD" : "#EEF0F2"} />
        </linearGradient>
      </defs>
      <rect width="200" height="140" fill={`url(#sky${clean})`} />
      <rect x="12" y="30" width="38" height="70" fill="#C9D3E3" />
      <rect x="140" y="18" width="46" height="82" fill="#B7C5DC" />
      <rect x="148" y="28" width="8" height="8" fill="#EAF0F8" />
      <rect x="164" y="28" width="8" height="8" fill="#EAF0F8" />
      <rect x="148" y="44" width="8" height="8" fill="#EAF0F8" />
      <rect x="0" y="98" width="200" height="42" fill="#D4D9DC" />
      <rect x="0" y="96" width="200" height="4" fill="#BFC6CB" />
      {/* bus stop */}
      <rect x="64" y="52" width="58" height="5" rx="2" fill="#1B4DDB" />
      <rect x="66" y="57" width="3" height="41" fill="#7C8AA3" />
      <rect x="117" y="57" width="3" height="41" fill="#7C8AA3" />
      <rect x="72" y="80" width="40" height="4" rx="2" fill="#9AA6BA" />
      {clean ? (
        <>
          <rect x="128" y="76" width="14" height="22" rx="2" fill="#0E9F87" />
          <rect x="126" y="73" width="18" height="4" rx="2" fill="#0B6E5E" />
          <circle cx="40" cy="88" r="9" fill="#6FBF4A" />
          <rect x="39" y="90" width="2" height="8" fill="#5A6A52" />
        </>
      ) : (
        <>
          <ellipse cx="100" cy="102" rx="44" ry="12" fill="#8E7F66" />
          <circle cx="78" cy="96" r="9" fill="#5E6E5A" />
          <circle cx="96" cy="92" r="11" fill="#2C2F36" />
          <circle cx="114" cy="96" r="9" fill="#A2876A" />
          <rect x="120" y="88" width="14" height="10" rx="2" transform="rotate(18 127 93)" fill="#E9E2D3" />
          <circle cx="88" cy="101" r="6" fill="#C6B9A2" />
          <rect x="128" y="76" width="14" height="22" rx="2" transform="rotate(-24 135 87)" fill="#5E6B78" />
        </>
      )}
    </svg>
  );
}

function AppBar({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 px-5 pb-3 pt-4">
      <ChevronLeft className="size-4 text-fog" />
      <span className="text-[14px] font-semibold text-ink">{title}</span>
    </div>
  );
}

export function ReportScreen() {
  const r = useLang().t.screens.report;
  return (
    <div className="flex h-full flex-col text-[11px]">
      <AppBar title={r.title} />
      <div className="flex-1 space-y-2.5 px-4">
        <div className="rounded-2xl border border-mist bg-white p-3">
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-fog">
            {r.s1} <Mic className="size-3.5 text-cobalt" />
          </div>
          <p className="leading-snug text-ink">{r.text}</p>
        </div>
        <div className="rounded-2xl border border-mist bg-white p-3">
          <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-fog">{r.s2}</div>
          <div className="flex gap-2">
            <StreetPhoto className="h-16 w-20 rounded-lg" />
            <div className="grid h-16 w-16 place-items-center rounded-lg border border-dashed border-haze text-lg text-fog">+</div>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-mist bg-white">
          <div className="px-3 pt-3 text-[10px] font-semibold uppercase tracking-wider text-fog">{r.s3}</div>
          <div className="hairline-grid relative mt-2 h-24 bg-cobalt-soft/60">
            <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 bg-white/80" />
            <div className="absolute inset-y-0 left-[38%] w-3 bg-white/80" />
            <MapPin className="absolute left-[42%] top-[22%] size-7 fill-ember text-white drop-shadow" />
          </div>
        </div>
      </div>
      <div className="p-4">
        <div className="rounded-full bg-ink py-3 text-center text-[12px] font-semibold text-white">{r.submit}</div>
      </div>
    </div>
  );
}

export function TrackScreen() {
  const tr = useLang().t.screens.track;
  const steps = tr.steps.map((s, n) => ({ ...s, done: n < 3, now: n === 2 }));
  return (
    <div className="flex h-full flex-col text-[11px]">
      <AppBar title={tr.title} />
      <div className="space-y-2.5 px-4">
        <div className="rounded-2xl bg-ink p-3.5 text-white">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-white/60">GRV-2026-11-000128</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-teal/25 px-2 py-0.5 text-[9px] font-semibold text-[#7FE3CF]">
              <Sparkles className="size-2.5" /> {tr.routed}
            </span>
          </div>
          <div className="mt-2 text-[15px] font-semibold">{tr.cat}</div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[10px]">
            <div className="rounded-lg bg-white/10 p-2">
              <div className="text-white/55">{tr.dept}</div>
              <div className="font-semibold">{tr.deptV}</div>
            </div>
            <div className="rounded-lg bg-white/10 p-2">
              <div className="text-white/55">{tr.sev}</div>
              <div className="font-semibold text-[#FFB89A]">{tr.sevV}</div>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-mist bg-white p-3.5">
          <ol className="relative space-y-3 border-l border-mist pl-4">
            {steps.map((s) => (
              <li key={s.t} className="relative">
                <span
                  className={`absolute -left-[21.5px] top-0.5 grid size-3 place-items-center rounded-full ring-4 ring-white ${
                    s.now ? "bg-cobalt" : s.done ? "bg-leaf" : "bg-haze"
                  }`}
                />
                <div className={`font-semibold ${s.done ? "text-ink" : "text-fog"}`}>{s.t}</div>
                <div className="text-[10px] text-fog">{s.s}</div>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-xl bg-cobalt-soft px-3 py-2 text-[10px] text-cobalt-deep">{tr.linked}</div>
      </div>
    </div>
  );
}

export function ResolveScreen() {
  const r = useLang().t.screens.resolve;
  return (
    <div className="flex h-full flex-col text-[11px]">
      <AppBar title={r.title} />
      <div className="space-y-2.5 px-4">
        <div className="grid grid-cols-2 gap-2">
          <figure>
            <StreetPhoto className="aspect-[4/3] w-full rounded-xl" />
            <figcaption className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-fog">{r.before}</figcaption>
          </figure>
          <figure>
            <StreetPhoto clean className="aspect-[4/3] w-full rounded-xl ring-2 ring-leaf" />
            <figcaption className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-leaf">{r.after}</figcaption>
          </figure>
        </div>
        <div className="rounded-2xl border border-mist bg-white p-3.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-leaf-soft px-2 py-0.5 text-[10px] font-semibold text-[#3D7F22]">
            <Check className="size-3" /> {r.fixed}
          </span>
          <p className="mt-2 leading-snug text-ink">{r.note}</p>
          <p className="mt-1 text-[10px] text-fog">{r.dept}</p>
        </div>
        <div className="rounded-2xl border border-mist bg-white p-3.5">
          <p className="text-ink">{r.notFixed}</p>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-haze px-3 py-1.5 text-[10px] font-semibold text-ink">
            <RotateCcw className="size-3" /> {r.reopen}
          </div>
        </div>
      </div>
    </div>
  );
}
