"use client";

import { useEffect } from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { AnimatedCTA } from "./AnimatedCTA";

interface NavItem {
  href: string;
  label: string;
}

interface MobileMenuProps {
  open: boolean;
  items: NavItem[];
  pathname: string;
  onClose: () => void;
}

/**
 * Full-screen graphite mobile navigation overlay with staggered entrance,
 * active lime indicator, Escape key and backdrop/outside-click close.
 */
export function MobileMenu({ open, items, pathname, onClose }: MobileMenuProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-carbon p-6 text-inverse md:hidden"
    >
      {/* Keep inner surface clickable without closing */}
      <div className="flex h-full flex-col justify-between" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-divider-dark pb-4">
          <BrandLogo dark onNavigate={onClose} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-10 w-10 flex-col items-center justify-center gap-1.5 text-inverse"
          >
            <span className="h-[1.5px] w-6 translate-y-[3.75px] rotate-45 bg-inverse transition-transform duration-300" />
            <span className="h-[1.5px] w-6 -translate-y-[3.75px] -rotate-45 bg-inverse transition-transform duration-300" />
          </button>
        </div>

        <nav className="my-auto flex flex-col divide-y divide-divider-dark" aria-label="Mobile">
          {items.map((item, idx) => {
            const active =
              pathname === item.href ||
              (item.href === "/portfolio" && pathname.startsWith("/portfolio"));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                style={{ animationDelay: `${idx * 65}ms` }}
                className={`nav-mobile-stagger flex items-baseline justify-between py-5 text-4xl font-medium tracking-[-0.03em] transition-colors ${
                  active ? "text-lime" : "text-inverse hover:text-lime"
                }`}
              >
                <span className="flex items-center gap-3">
                  {active && (
                    <span className="inline-block h-2.5 w-2.5 bg-lime" aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                </span>
                <span className="font-mono text-xs text-lime">0{idx + 1}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-col gap-3 border-t border-divider-dark pt-5">
          <AnimatedCTA
            href="/contact"
            label="Start a Project"
            darkNavbar
            onClick={onClose}
            className="h-12 w-full"
          />
          <Link
            href="/sign-in"
            onClick={onClose}
            className="btn-outline-dark w-full justify-between"
          >
            <span>Portal Login</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
