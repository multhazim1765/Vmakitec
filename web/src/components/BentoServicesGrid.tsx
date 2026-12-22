import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ServiceItem } from "@/lib/site-data";

export function BentoServicesGrid({ services }: { services: ServiceItem[] }) {
  const bySlug = (slug: string) => services.find((s) => s.slug === slug);

  const web = bySlug("web-development");
  const mobile = bySlug("mobile-app-development");
  const ai = bySlug("ai-solutions");
  const data = bySlug("data-analytics");
  const uiux = bySlug("ui-ux-design");
  const archviz = bySlug("architectural-visualization");
  const digital = bySlug("digital-transformation");

  return (
    <section id="services" className="aurora-section bg-cloud">
      <div className="aurora-container">
        <div className="mb-12 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <div>
            <p className="aurora-eyebrow text-violet">02 / CAPABILITIES</p>
            <h2 className="aurora-section-title mt-3 text-ink">
              Everything you need.
              <br />
              One <span className="text-gradient">technology partner</span>.
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-violet"
          >
            View full pricing &amp; scope <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-6 lg:grid-cols-12">
          {/* Card 1 — Website Development (Large horizontal) */}
          {web && (
            <Link
              href={`/contact?service=${web.slug}`}
              className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-3xl p-7 text-white transition-transform duration-300 hover:-translate-y-1 md:col-span-6 lg:col-span-8 lg:p-9"
              style={{ background: "linear-gradient(130deg, #1E3FFF 0%, #5B3EFF 58%, #7950FF 100%)" }}
            >
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="max-w-md">
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/75">
                    01 · {web.startingPrice ? `From ${web.startingPrice}` : "Custom"}
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                    {web.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">
                    {web.shortDescription}
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </div>

              {/* Floating browser mockup */}
              <div className="relative z-10 mt-8 rounded-t-xl border border-white/20 bg-white/10 p-3 backdrop-blur-md">
                <div className="mb-2.5 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-white/40" />
                  <span className="h-2 w-2 rounded-full bg-white/40" />
                  <span className="h-2 w-2 rounded-full bg-white/40" />
                  <span className="ml-2 h-2 w-28 rounded-full bg-white/20" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2 h-14 rounded-lg bg-white/15" />
                  <div className="h-14 rounded-lg bg-cyan/30" />
                </div>
              </div>
            </Link>
          )}

          {/* Card 2 — Mobile Applications (Tall vertical) */}
          {mobile && (
            <Link
              href={`/contact?service=${mobile.slug}`}
              className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-3xl p-7 text-ink transition-transform duration-300 hover:-translate-y-1 md:col-span-3 lg:col-span-4 lg:row-span-2 lg:p-8"
              style={{ background: "linear-gradient(160deg, #FFE4F2 0%, #ECE2FF 55%, #DFEBFF 100%)" }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-violet">
                    02 · {mobile.startingPrice ? `From ${mobile.startingPrice}` : "Custom"}
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-semibold tracking-[-0.03em]">
                    {mobile.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-secondary">
                    {mobile.shortDescription}
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/80 text-ink shadow-sm transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </div>

              {/* Minimal phone mockup */}
              <div className="mx-auto mt-8 w-[180px] rounded-[28px] border border-slate-900/10 bg-midnight p-2.5 shadow-[0_24px_50px_-15px_rgba(121,80,255,0.35)]">
                <div className="flex aspect-[9/15] flex-col justify-between rounded-[20px] bg-gradient-to-b from-white to-[#F2F4FF] p-3.5 text-ink">
                  <div className="mx-auto h-1 w-10 rounded-full bg-slate-300" />
                  <div className="space-y-2">
                    <div className="h-14 rounded-xl bg-gradient-to-r from-royal to-pink opacity-90" />
                    <div className="h-3 w-4/5 rounded bg-slate-200" />
                    <div className="h-3 w-3/5 rounded bg-slate-200" />
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <div className="h-8 rounded-lg bg-violet/15" />
                    <div className="h-8 rounded-lg bg-cyan/20" />
                    <div className="h-8 rounded-lg bg-pink/20" />
                  </div>
                </div>
              </div>
            </Link>
          )}

          {/* Card 3 — AI Solutions (Dark neural network) */}
          {ai && (
            <Link
              href={`/contact?service=${ai.slug}`}
              className="group relative flex min-h-[250px] flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-midnight p-7 text-white transition-transform duration-300 hover:-translate-y-1 md:col-span-3 lg:col-span-4"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-cyan/20 blur-[56px]"
              />
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-cyan">
                    03 · {ai.startingPrice ? `From ${ai.startingPrice}` : "Custom"}
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-semibold tracking-[-0.03em]">
                    {ai.title}
                  </h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-cyan transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
              <svg viewBox="0 0 260 72" className="relative z-10 mt-6 h-16 w-full opacity-80" aria-hidden="true">
                <line x1="20" y1="36" x2="90" y2="16" stroke="#39D5FF" strokeOpacity="0.45" />
                <line x1="20" y1="36" x2="90" y2="56" stroke="#7950FF" strokeOpacity="0.45" />
                <line x1="90" y1="16" x2="170" y2="36" stroke="#39D5FF" strokeOpacity="0.55" />
                <line x1="90" y1="56" x2="170" y2="36" stroke="#FF83C5" strokeOpacity="0.5" />
                <line x1="170" y1="36" x2="240" y2="36" stroke="#72F5C1" strokeOpacity="0.6" />
                <circle cx="20" cy="36" r="5" fill="#39D5FF" />
                <circle cx="90" cy="16" r="5" fill="#7950FF" />
                <circle cx="90" cy="56" r="5" fill="#FF83C5" />
                <circle cx="170" cy="36" r="6" fill="#39D5FF" />
                <circle cx="240" cy="36" r="5" fill="#72F5C1" />
              </svg>
              <p className="relative z-10 mt-3 text-xs leading-relaxed text-white/70">
                Chatbots, LLM integration, and intelligent workflow automation.
              </p>
            </Link>
          )}

          {/* Card 4 — Data Analytics (Light mint) */}
          {data && (
            <Link
              href={`/contact?service=${data.slug}`}
              className="group relative flex min-h-[250px] flex-col justify-between overflow-hidden rounded-3xl p-7 text-ink transition-transform duration-300 hover:-translate-y-1 md:col-span-3 lg:col-span-4"
              style={{ background: "linear-gradient(145deg, #E2FBF1 0%, #D9F5FF 100%)" }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-emerald-800">
                    04 · {data.startingPrice ? `From ${data.startingPrice}` : "Custom"}
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-semibold tracking-[-0.03em]">
                    {data.title}
                  </h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/80 text-ink transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-6 flex items-end gap-2">
                {[38, 56, 44, 78, 64, 92].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-md bg-emerald-600/75 transition-all duration-300 group-hover:bg-royal"
                    style={{ height: `${h * 0.62}px` }}
                  />
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-700">
                Interactive BI dashboards, ETL pipelines, and KPI reporting.
              </p>
            </Link>
          )}

          {/* Card 5 — UI/UX Design (Soft lavender) */}
          {uiux && (
            <Link
              href={`/contact?service=${uiux.slug}`}
              className="group relative flex min-h-[240px] flex-col justify-between overflow-hidden rounded-3xl p-7 text-ink transition-transform duration-300 hover:-translate-y-1 md:col-span-3 lg:col-span-4"
              style={{ background: "linear-gradient(145deg, #F0EAFF 0%, #FAF5FF 100%)" }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-violet">
                    05 · {uiux.startingPrice ? `From ${uiux.startingPrice}` : "Custom"}
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-semibold tracking-[-0.03em]">
                    {uiux.title}
                  </h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-ink shadow-sm transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-6 flex items-center gap-2">
                <span className="rounded-full bg-violet px-3 py-1 text-[11px] font-medium text-white">Button</span>
                <span className="rounded-full border border-violet/30 bg-white px-3 py-1 text-[11px] font-medium text-ink">Card</span>
                <span className="rounded-full bg-pink/25 px-3 py-1 text-[11px] font-medium text-ink">Token</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-secondary">
                Wireframes, design systems, and crisp interactive prototypes.
              </p>
            </Link>
          )}

          {/* Card 6 — 3D Architectural Visualization (Large cinematic dark) */}
          {archviz && (
            <Link
              href={`/portfolio/archviz`}
              className="group relative flex min-h-[240px] flex-col justify-between overflow-hidden rounded-3xl p-7 text-white transition-transform duration-300 hover:-translate-y-1 md:col-span-3 lg:col-span-4"
              style={{ background: "linear-gradient(135deg, #101522 0%, #1E2540 60%, #2D1F4F 100%)" }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-pink">
                    06 · Custom Quote
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-semibold tracking-[-0.03em]">
                    3D Visualization
                  </h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-6 text-sm leading-relaxed text-white/75">
                Interactive browser-based architectural walkthroughs built to explore spaces before construction.
              </p>
            </Link>
          )}

          {/* Card 7 — Digital Transformation (Minimal dark blue) */}
          {digital && (
            <Link
              href={`/contact?service=${digital.slug}`}
              className="group relative flex min-h-[240px] flex-col justify-between overflow-hidden rounded-3xl p-7 text-white transition-transform duration-300 hover:-translate-y-1 md:col-span-6 lg:col-span-4"
              style={{ background: "linear-gradient(135deg, #0A1633 0%, #122963 100%)" }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-mint">
                    07 · {digital.startingPrice ? `From ${digital.startingPrice}` : "Custom"}
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-semibold tracking-[-0.03em]">
                    {digital.title}
                  </h3>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-6 text-sm leading-relaxed text-white/75">
                Automating manual workflows into role-based cloud systems and modern software pipelines.
              </p>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
