"use client";

import Link from "next/link";

interface AnimatedCTAProps {
  href: string;
  label?: string;
  darkNavbar?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Primary "Start a Project ↗" button.
 * Default: lime (#B7F34A) with carbon text (#0B0D0C), 6px radius.
 * Hover: dark background fills smoothly from below, text shifts to white,
 * and arrow slides diagonally upward.
 */
export function AnimatedCTA({
  href,
  label = "Start a Project",
  darkNavbar = false,
  onClick,
  className = "",
}: AnimatedCTAProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group relative inline-flex h-10 items-center justify-center gap-1.5 overflow-hidden rounded-[6px] border px-4 text-[13px] font-semibold transition-colors duration-300 ${
        darkNavbar
          ? "border-lime bg-lime text-carbon hover:border-inverse"
          : "border-lime bg-lime text-carbon hover:border-carbon"
      } ${className}`}
    >
      {/* Sliding dark fill from bottom */}
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-bottom scale-y-0 bg-carbon transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100"
      />
      <span className="relative z-10 transition-colors duration-300 group-hover:text-white">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="relative z-10 inline-block text-xs transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px] group-hover:-translate-y-[3px] group-hover:text-lime"
      >
        ↗
      </span>
    </Link>
  );
}
