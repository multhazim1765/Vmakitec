"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "./navbar/BrandLogo";
import { AnimatedNavLink } from "./navbar/AnimatedNavLink";
import { ScrollProgress } from "./navbar/ScrollProgress";
import { AnimatedCTA } from "./navbar/AnimatedCTA";
import { MobileMenu } from "./navbar/MobileMenu";

const NAV_LINKS = [
  { href: "/portfolio", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/studio", label: "Studio" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDarkSection, setIsDarkSection] = useState(false);

  // Moving rotating lime square indicator state
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [indicator, setIndicator] = useState<{ x: number; visible: boolean; rotated: boolean }>({
    x: 0,
    visible: false,
    rotated: false,
  });

  const activeIndex = NAV_LINKS.findIndex(
    (item) =>
      pathname === item.href ||
      (item.href === "/portfolio" && pathname.startsWith("/portfolio"))
  );

  const targetIndex = hoveredIndex !== null ? hoveredIndex : activeIndex;

  const updateIndicatorPosition = useCallback((idx: number, rotate: boolean) => {
    const navEl = navRef.current;
    const linkEl = idx >= 0 ? linkRefs.current[idx] : null;
    if (!navEl || !linkEl) {
      setIndicator((prev) => ({ ...prev, visible: false }));
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const linkRect = linkEl.getBoundingClientRect();
    // Position small 6px square centered horizontally beneath the active/hovered link
    setIndicator({
      x: linkRect.left - navRect.left + linkRect.width / 2 - 3,
      visible: true,
      rotated: rotate,
    });
  }, []);

  useLayoutEffect(() => {
    updateIndicatorPosition(targetIndex, hoveredIndex !== null);
  }, [targetIndex, hoveredIndex, updateIndicatorPosition]);

  useEffect(() => {
    const onResize = () => updateIndicatorPosition(targetIndex, false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [targetIndex, updateIndicatorPosition]);

  // Intelligent scroll shrink + automatic dark/light section contrast detection
  useEffect(() => {
    let rafId = 0;

    const detectTheme = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      // Sample elements directly below the navbar center line
      const probeY = Math.min(window.innerHeight - 1, (y > 24 ? 66 : 88) + 8);
      const candidates = document.querySelectorAll<HTMLElement>("main section, footer");
      let dark = false;

      for (const el of candidates) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          const cls = el.className || "";
          if (
            cls.includes("bg-carbon") ||
            cls.includes("bg-graphite") ||
            cls.includes("bg-carbon-ambient") ||
            cls.includes("bg-graphite-ambient") ||
            el.tagName.toLowerCase() === "footer"
          ) {
            dark = true;
          }
          break;
        }
      }

      // On standalone dark pages like /contact
      if (candidates.length === 0 || document.querySelector("main.bg-carbon-ambient")) {
        if (document.querySelector("div.bg-carbon-ambient")) dark = true;
      }

      setIsDarkSection(dark);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(detectTheme);
    };

    detectTheme();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full border-b transition-[height,background-color,border-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled ? "h-[66px]" : "h-[88px]"
        } ${
          isDarkSection
            ? "border-divider-dark bg-[#0B0D0C] text-inverse"
            : "border-divider-light bg-[#F8F8F3] text-ink"
        }`}
      >
        <div className="editorial-container flex h-full items-center justify-between gap-4">
          {/* Left: Official Logo + Two-Line Brand Lockup */}
          <BrandLogo dark={isDarkSection} />

          {/* Centre: Rolling Navigation Links + Moving Rotating Lime Square */}
          <nav
            ref={navRef}
            aria-label="Primary"
            onMouseLeave={() => setHoveredIndex(null)}
            className="relative hidden items-center gap-8 md:flex"
          >
            {NAV_LINKS.map((item, idx) => (
              <AnimatedNavLink
                key={item.href}
                href={item.href}
                label={item.label}
                active={idx === activeIndex}
                dark={isDarkSection}
                onHoverStart={() => setHoveredIndex(idx)}
                onFocus={() => setHoveredIndex(idx)}
                innerRef={(el) => {
                  linkRefs.current[idx] = el;
                }}
              />
            ))}

            {/* Single traveling lime-green square rotating 90deg during movement */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1.5 h-[6px] w-[6px] bg-lime transition-[transform,opacity] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: indicator.visible ? 1 : 0,
                transform: `translateX(${indicator.x}px) rotate(${indicator.rotated ? 90 : 0}deg)`,
              }}
            />
          </nav>

          {/* Right: Portal Login & Animated Start a Project CTA */}
          <div className="hidden items-center gap-5 md:flex">
            <Link
              href="/sign-in"
              className={`group inline-flex items-center gap-1 text-[14px] transition-colors duration-300 ${
                isDarkSection
                  ? "text-inverse/75 hover:text-inverse"
                  : "text-secondary hover:text-ink"
              }`}
            >
              <span>Portal Login</span>
              <span
                aria-hidden="true"
                className="inline-block text-xs transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
              >
                ↗
              </span>
            </Link>
            <AnimatedCTA href="/contact" darkNavbar={isDarkSection} />
          </div>

          {/* Animated Hamburger → X Mobile Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            className={`inline-flex h-10 w-10 flex-col items-center justify-center gap-[5px] md:hidden ${
              isDarkSection ? "text-inverse" : "text-ink"
            }`}
          >
            <span
              className={`h-[1.5px] w-6 bg-current transition-transform duration-300 ${
                menuOpen ? "translate-y-[3.25px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-[1.5px] w-6 bg-current transition-transform duration-300 ${
                menuOpen ? "-translate-y-[3.25px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>

        {/* Thin 2px Lime Scroll Progress Indicator */}
        <ScrollProgress />
      </header>

      <MobileMenu
        open={menuOpen}
        items={NAV_LINKS}
        pathname={pathname}
        onClose={() => setMenuOpen(false)}
      />
    </>
  );
}
