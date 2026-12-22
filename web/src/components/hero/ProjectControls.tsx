"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";

interface ProjectControlsProps {
  currentIndex: number;
  total: number;
  title: string;
  href: string;
  external: boolean;
  statusBadge?: string;
  paused: boolean;
  progressKey: number;
  durationMs: number;
  onPrev: () => void;
  onNext: () => void;
  onTogglePause: () => void;
}

/**
 * Editorial controls strip positioned directly beneath the hero showcase visual:
 *   01 / 05   VMAKITEC Archviz ↗            [⏸]  ←  →
 * with a thin lime auto-advance progress bar along its bottom edge.
 */
export function ProjectControls({
  currentIndex,
  total,
  title,
  href,
  external,
  statusBadge,
  paused,
  progressKey,
  durationMs,
  onPrev,
  onNext,
  onTogglePause,
}: ProjectControlsProps) {
  return (
    <div className="relative mt-4 border-t border-divider-light pt-4 pb-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <span className="shrink-0 font-mono text-[11px] font-medium tracking-[0.08em] text-forest">
            {String(currentIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>

          {external ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-w-0 items-center gap-1.5 truncate text-[14px] font-semibold tracking-[-0.015em] text-carbon transition-colors hover:text-forest sm:text-[15px]"
            >
              <span className="truncate">{title}</span>
              <span className="shrink-0 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]">
                ↗
              </span>
            </a>
          ) : (
            <Link
              href={href}
              className="group inline-flex min-w-0 items-center gap-1.5 truncate text-[14px] font-semibold tracking-[-0.015em] text-carbon transition-colors hover:text-forest sm:text-[15px]"
            >
              <span className="truncate">{title}</span>
              <span className="shrink-0 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]">
                ↗
              </span>
            </Link>
          )}

          {statusBadge && (
            <span className="hidden shrink-0 rounded-[4px] border border-forest/30 bg-paper-secondary px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-forest sm:inline-block">
              {statusBadge}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
            aria-pressed={paused}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-divider-light text-carbon transition-colors hover:border-carbon"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous project"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-divider-light text-carbon transition-colors hover:border-carbon"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next project"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-divider-light text-carbon transition-colors hover:border-carbon"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Thin lime auto-advance progress line */}
      <div className="mt-3 h-[2px] w-full overflow-hidden bg-divider-light">
        <div
          key={progressKey}
          className="hero-slide-progress h-full origin-left bg-lime"
          style={{
            animationDuration: `${durationMs}ms`,
            animationPlayState: paused ? "paused" : "running",
          }}
        />
      </div>
    </div>
  );
}
