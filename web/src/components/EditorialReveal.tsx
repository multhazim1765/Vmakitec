"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface EditorialRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Restrained scroll reveal using GSAP ScrollTrigger.
 * Content remains visible if JS/animations are disabled or reduced motion is requested.
 */
export function EditorialReveal({ children, className = "", delay = 0 }: EditorialRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: 18, opacity: 0.92 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          delay,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
