"use client";

import { useEffect, useRef } from "react";
import { connect, shell } from "./roadmap.mjs";

const MARKUP = { __html: shell() };

interface RoadmapProps {
  contactHref?: string;
}

/**
 * Interactive six-stop Innovation & Industries roadmap.
 * Synchronizes scroll progress to native SVG isometric illustrations
 * and offsets sticky positioning dynamically below the active header.
 */
export function Roadmap({ contactHref = "/contact" }: RoadmapProps) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const updateOffset = () => {
      const header = document.querySelector("header");
      const h = header ? Math.round(header.getBoundingClientRect().height) : 66;
      el.style.setProperty("--vmr-offset", `${h}px`);
    };

    updateOffset();
    window.addEventListener("resize", updateOffset, { passive: true });
    window.addEventListener("scroll", updateOffset, { passive: true });
    const cleanup = connect(el, { contactHref });

    return () => {
      window.removeEventListener("resize", updateOffset);
      window.removeEventListener("scroll", updateOffset);
      cleanup();
    };
  }, [contactHref]);

  return (
    <section
      id="innovation"
      className="vmr border-t border-divider-light"
      aria-label="Innovation and industries"
      ref={rootRef}
      dangerouslySetInnerHTML={MARKUP}
    />
  );
}
