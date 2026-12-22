"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PortfolioProject } from "@/lib/site-data";

export function CinematicShowcase({ projects }: { projects: PortfolioProject[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = projects[selectedIndex] || projects[0];
  if (!current) return null;

  const themes = [
    {
      accent: "from-[#315CFF]/30 via-[#7950FF]/25 to-[#080B14]",
      badge: "text-cyan border-cyan/30 bg-cyan/10",
      screenBg: "linear-gradient(135deg, #0D1429 0%, #191B3A 55%, #0B1224 100%)",
      label: "3D INTERACTIVE WALKTHROUGH",
    },
    {
      accent: "from-[#FF83C5]/22 via-[#7950FF]/20 to-[#080B14]",
      badge: "text-pink border-pink/30 bg-pink/10",
      screenBg: "linear-gradient(135deg, #211618 0%, #2C1E22 55%, #161115 100%)",
      label: "SERVICE PLATFORM",
    },
    {
      accent: "from-[#39D5FF]/24 via-[#315CFF]/24 to-[#080B14]",
      badge: "text-mint border-mint/30 bg-mint/10",
      screenBg: "linear-gradient(135deg, #0B1D30 0%, #102A43 55%, #081524 100%)",
      label: "RESPONSIVE WEB PLATFORM",
    },
  ];
  const theme = themes[selectedIndex % themes.length];

  return (
    <section className="bg-aurora-dark relative overflow-hidden py-20 text-white md:py-28">
      <div className="aurora-container relative z-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="aurora-eyebrow text-cyan">SHOWCASE / INTERACTIVE PREVIEW</p>
            <h2 className="aurora-section-title mt-3 text-white">
              Crafted for real-world <span className="text-gradient-cool">impact</span>.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Showcase projects"
            className="flex flex-wrap gap-2 rounded-full border border-white/10 bg-white/5 p-1.5 backdrop-blur-md"
          >
            {projects.slice(0, 3).map((p, idx) => (
              <button
                key={p.slug}
                type="button"
                role="tab"
                aria-selected={selectedIndex === idx}
                onClick={() => setSelectedIndex(idx)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                  selectedIndex === idx
                    ? "bg-white text-midnight shadow-sm"
                    : "text-white/70 hover:text-white"
                }`}
              >
                {p.title.replace("VMAKITEC ", "")}
              </button>
            ))}
          </div>
        </div>

        {/* Device Stage */}
        <div
          className={`relative mt-10 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br p-6 sm:p-10 lg:mt-14 lg:p-14 ${theme.accent}`}
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Laptop Presentation */}
            <div className="lg:col-span-8">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0A0E19] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.75)]">
                {/* Browser chrome */}
                <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  </div>
                  <span className="font-mono text-[10px] text-white/45">
                    {current.liveUrl ? current.liveUrl.replace("https://", "") : `${current.slug}.vmakitec.tech`}
                  </span>
                  <span className="h-2.5 w-8" />
                </div>

                {/* Screen preview */}
                <div
                  className="relative flex aspect-[16/10] flex-col justify-between p-6 sm:p-10"
                  style={{ background: theme.screenBg }}
                >
                  {current.coverImage ? (
                    <img
                      src={current.coverImage}
                      alt={current.title}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <span className={`inline-flex rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${theme.badge}`}>
                          {theme.label}
                        </span>
                        <span className="font-mono text-[11px] text-white/45">{current.projectYear || "2025"}</span>
                      </div>

                      <div className="my-auto">
                        <p className="font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">
                          {current.title}
                        </p>
                        <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/70 sm:text-base">
                          {current.summary}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 font-mono text-[11px] text-white/55">
                        <span>{current.techStack.join(" · ")}</span>
                        <span>{current.category}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Companion Mobile Preview & Actions */}
            <div className="flex flex-col justify-between gap-8 lg:col-span-4">
              {/* Compact mobile frame */}
              <div className="hidden rounded-[28px] border border-white/15 bg-[#0A0E19] p-2.5 shadow-2xl sm:block sm:max-w-[230px] lg:ml-auto">
                <div
                  className="flex aspect-[9/16] flex-col justify-between rounded-[20px] p-4"
                  style={{ background: theme.screenBg }}
                >
                  <div className="mx-auto h-1 w-10 rounded-full bg-white/25" />
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-cyan">Mobile View</p>
                    <p className="font-display mt-1 text-lg font-semibold leading-tight text-white">
                      {current.title.replace("VMAKITEC ", "")}
                    </p>
                    <p className="mt-1.5 text-[11px] leading-snug text-white/65">
                      {current.servicesProvided.slice(0, 2).join(" & ")}
                    </p>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-2/3 rounded-full" style={{ background: "var(--gradient-primary)" }} />
                  </div>
                </div>
              </div>

              <div>
                <p className="aurora-eyebrow text-white/50">{current.industry || current.category}</p>
                <h3 className="font-display mt-2 text-2xl font-semibold tracking-[-0.02em] text-white">
                  {current.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{current.summary}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href={`/portfolio/${current.slug}`}
                    className="btn-aurora px-5 py-2.5 text-sm"
                  >
                    Case Study <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  {current.liveUrl && (
                    <a
                      href={current.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
                    >
                      Live Site <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
