"use client";

import Link from "next/link";

interface AnimatedNavLinkProps {
  href: string;
  label: string;
  active: boolean;
  dark: boolean;
  onHoverStart: () => void;
  onFocus: () => void;
  innerRef: (el: HTMLAnchorElement | null) => void;
}

/**
 * Navigation link with rolling duplicate text swap on hover/focus (340ms).
 * Existing text slides upward while an identical copy enters from below.
 */
export function AnimatedNavLink({
  href,
  label,
  active,
  dark,
  onHoverStart,
  onFocus,
  innerRef,
}: AnimatedNavLinkProps) {
  return (
    <Link
      ref={innerRef}
      href={href}
      aria-current={active ? "page" : undefined}
      onMouseEnter={onHoverStart}
      onFocus={onFocus}
      className={`group relative inline-flex h-8 items-center overflow-hidden px-1 text-[14px] transition-colors duration-300 ${
        active
          ? dark
            ? "font-semibold text-inverse"
            : "font-semibold text-ink"
          : dark
            ? "font-medium text-inverse/70 hover:text-inverse"
            : "font-medium text-secondary hover:text-ink"
      }`}
    >
      <span className="relative block h-[1.35em] overflow-hidden leading-[1.35em]">
        <span className="block transition-transform duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="block transition-transform duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full"
        >
          {label}
        </span>
      </span>
    </Link>
  );
}
