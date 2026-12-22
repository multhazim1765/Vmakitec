"use client";

import type { ReactNode } from "react";

interface AnimatedUnderlineProps {
  children: ReactNode;
}

/**
 * Hand-drawn SVG lime underline beneath the word "everyday".
 * Animates once left-to-right via stroke-dashoffset after the headline reveal.
 */
export function AnimatedUnderline({ children }: AnimatedUnderlineProps) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 280 22"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-1.5 left-0 h-[0.2em] w-full sm:-bottom-2"
      >
        <path
          d="M3 15.5C58 7.5 142 5.2 277 12.2"
          stroke="#B7F34A"
          strokeWidth="6.5"
          strokeLinecap="round"
          className="hero-underline-draw"
        />
      </svg>
    </span>
  );
}
