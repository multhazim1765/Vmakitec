"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { TestimonialItem } from "@/lib/site-data";

/**
 * Editorial testimonial display on light sage surface.
 * Strictly hidden when no approved testimonials exist in the database.
 */
export function TestimonialsSection({ testimonials }: { testimonials: TestimonialItem[] }) {
  const [index, setIndex] = useState(0);

  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  const current = testimonials[index];
  const prev = () => setIndex((i) => (i === 0 ? testimonials.length - 1 : i - 1));
  const next = () => setIndex((i) => (i === testimonials.length - 1 ? 0 : i + 1));

  return (
    <section id="client-words" className="editorial-section border-t border-divider-light bg-paper-secondary text-ink">
      <div className="editorial-container">
        <div className="flex items-center justify-between gap-4">
          <p className="editorial-label text-forest">05 / CLIENT WORDS</p>
          {testimonials.length > 1 && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous testimonial"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-divider-light text-ink transition-colors hover:border-ink"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next testimonial"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-divider-light text-ink transition-colors hover:border-ink"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          )}
        </div>

        <blockquote className="mt-10 max-w-4xl">
          <p className="text-2xl font-medium leading-[1.28] tracking-[-0.02em] text-ink md:text-4xl">
            “{current.feedback}”
          </p>
          <footer className="mt-8 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-divider-light pt-5">
            <span className="font-medium text-ink">{current.clientName}</span>
            {(current.role || current.companyName) && (
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
                {[current.role, current.companyName].filter(Boolean).join(" · ")}
              </span>
            )}
            {current.projectName && (
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-forest">
                {current.projectName}
              </span>
            )}
          </footer>
        </blockquote>
      </div>
    </section>
  );
}
