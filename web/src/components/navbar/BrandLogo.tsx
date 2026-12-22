"use client";

import { useState } from "react";
import Link from "next/link";

interface BrandLogoProps {
  dark: boolean;
  onNavigate?: () => void;
}

/**
 * Official VMAKITEC logo with two-line editorial brand lockup:
 *   VMAKITEC
 *   WE MAKE IT EASY   (EASY underlined in lime)
 * Plays a subtle bottom-to-top tagline reveal + left-to-right underline draw
 * on initial mount and replays on hover.
 */
export function BrandLogo({ dark, onNavigate }: BrandLogoProps) {
  const [replayKey, setReplayKey] = useState(0);

  return (
    <Link
      href="/"
      onClick={onNavigate}
      onMouseEnter={() => setReplayKey((k) => k + 1)}
      className="group flex shrink-0 items-center gap-3 focus-visible:outline-offset-4"
    >
      <img
        src="/images/vmakitec-logo.jpg"
        alt="VMAKITEC logo"
        width={38}
        height={38}
        className={`h-9 w-9 shrink-0 rounded-full border object-cover transition-colors duration-300 ${
          dark ? "border-divider-dark" : "border-divider-light"
        }`}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`text-[19px] font-bold tracking-[-0.04em] transition-colors duration-300 sm:text-[21px] ${
            dark ? "text-inverse" : "text-ink"
          }`}
        >
          VMAKITEC
        </span>
        <span className="mt-1 overflow-hidden">
          <span
            key={replayKey}
            className={`nav-tagline-reveal block font-mono text-[9.5px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 sm:text-[10px] ${
              dark ? "text-inverse/70" : "text-secondary"
            }`}
          >
            WE MAKE IT{" "}
            <span className="relative inline-block font-semibold text-current">
              EASY
              <span
                aria-hidden="true"
                className="nav-easy-underline absolute -bottom-[1px] left-0 h-[1.5px] w-full origin-left bg-lime"
              />
            </span>
          </span>
        </span>
      </div>
    </Link>
  );
}
