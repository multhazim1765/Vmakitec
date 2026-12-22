"use client";

import { Plus } from "lucide-react";

export interface HotspotData {
  id: string;
  label: string;
  description: string;
  /** Position percentages relative to the showcase image container */
  x: number;
  y: number;
}

interface ProjectHotspotProps {
  hotspot: HotspotData;
  isOpen: boolean;
  onToggle: () => void;
}

/**
 * Circular lime-green hotspot pin with thin white outline and subtle pulse.
 * Opens an editorial tooltip card showing the feature title and description.
 */
export function ProjectHotspot({ hotspot, isOpen, onToggle }: ProjectHotspotProps) {
  const alignRight = hotspot.x > 58;
  const placeAbove = hotspot.y > 58;

  return (
    <div
      className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onToggle();
        }}
        aria-expanded={isOpen}
        aria-label={hotspot.label}
        className="group relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-lime text-carbon shadow-[0_6px_18px_rgba(11,13,12,0.28)] transition-transform duration-200 hover:scale-110 focus-visible:scale-110 sm:h-9 sm:w-9"
      >
        {!isOpen && (
          <span
            aria-hidden="true"
            className="hero-hotspot-pulse pointer-events-none absolute inset-0 rounded-full bg-lime/60"
          />
        )}
        <Plus
          className={`relative z-10 h-4 w-4 transition-transform duration-250 ${
            isOpen ? "rotate-45" : "rotate-0"
          }`}
          strokeWidth={2.5}
        />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label={hotspot.label}
          onClick={(e) => e.stopPropagation()}
          className={`absolute z-30 w-56 rounded-[6px] border border-divider-dark bg-carbon p-3.5 text-left text-inverse shadow-xl sm:w-64 ${
            alignRight ? "right-0" : "left-0"
          } ${placeAbove ? "bottom-11" : "top-11"}`}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-lime">
            Feature
          </p>
          <p className="mt-1 text-[13px] font-semibold leading-snug text-inverse">
            {hotspot.label}
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-inverse/75">
            {hotspot.description}
          </p>
        </div>
      )}
    </div>
  );
}
