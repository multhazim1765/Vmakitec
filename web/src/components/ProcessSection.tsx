"use client";

import { useEffect, useRef } from "react";
import { PROCESS_STEPS } from "@/lib/site-data";

const MAPPED_STEPS = PROCESS_STEPS.map((step, index) => ({
  title: step.title,
  description: step.description,
  phase: index,
}));

/**
 * Existing "04 / OUR PROCESS" ("How we work.") section enhanced with the
 * scroll-synchronized "From Paper to Product" illustration (phases 0–6).
 */
export function ProcessSection() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    // Dynamically sync --vmk-offset to the actual sticky navbar height
    const updateOffset = () => {
      const header = document.querySelector("header");
      const h = header ? Math.round(header.getBoundingClientRect().height) : 66;
      el.style.setProperty("--vmk-offset", `${h}px`);
    };
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import("./paper-process/scroll.mjs").then(({ bindPaper }) => {
        if (disposed) return;
        updateOffset();
        window.addEventListener("resize", updateOffset, { passive: true });
        cleanup = bindPaper(el);
      });
    }, { rootMargin: "800px 0px" });
    observer.observe(el);
    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener("resize", updateOffset);
      cleanup?.();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="process"
      className="vmk-process bg-graphite-ambient"
      aria-label="How we work"
    >
      <div className="vmk-intro">
        <div className="vmk-heading">
          <small>03 / OUR PROCESS</small>
          <h2>
            How we work<span>.</span>
          </h2>
          <p>
            A clear, disciplined sequence from first conversation through deployment and ongoing support.
          </p>
        </div>

        <div className="vmk-panel" data-paper-panel="">
          <svg
            className="vmk-paper"
            data-paper-art=""
            viewBox="0 0 720 470"
            aria-hidden="true"
          />
          <div className="vmk-legend">
            FROM PAPER TO PRODUCT
            <div className="vmk-stops" role="group" aria-label="Go to process step">
              {MAPPED_STEPS.map(({ title }, i) => (
                <button
                  type="button"
                  key={title}
                  data-paper-go={i}
                  title={title}
                  aria-label={`Go to ${title}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <ol className="vmk-steps" data-paper-list="">
        {MAPPED_STEPS.map(({ title, description, phase }, i) => (
          <li className="vmk-row" key={title} data-paper-step={phase}>
            <span className="vmk-num">{String(i + 1).padStart(2, "0")} —</span>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
