"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Minus } from "lucide-react";
import type { ServiceItem } from "@/lib/site-data";

export function ServicesAccordion({ services }: { services: ServiceItem[] }) {
  const [openSlug, setOpenSlug] = useState<string | null>(services[0]?.slug ?? null);

  return (
    <section id="services" className="editorial-section bg-paper text-ink">
      <div className="editorial-container">
        <div className="mb-12 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <div>
            <p className="editorial-label text-forest">02 / EXPERTISE</p>
            <h2 className="editorial-section-title mt-3 text-ink">
              What we do<span className="text-forest">.</span>
            </h2>
          </div>
          <p className="max-w-md text-[17px] leading-relaxed text-secondary">
            Practical engineering, clean interface design, and data-driven software tailored around business workflows.
          </p>
        </div>

        <div className="divide-y divide-divider-light border-y border-divider-light">
          {services.map((service, idx) => {
            const isOpen = openSlug === service.slug;
            return (
              <div
                key={service.slug}
                className="transition-colors hover:bg-paper-secondary/75"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`service-panel-${service.slug}`}
                  onClick={() => setOpenSlug(isOpen ? null : service.slug)}
                  className="group flex w-full items-center justify-between gap-4 py-6 text-left md:py-8"
                >
                  <div className="flex items-baseline gap-4 md:gap-10">
                    <span className="font-mono text-xs text-forest">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-2xl font-medium tracking-[-0.025em] text-ink transition-colors group-hover:text-forest md:text-4xl">
                      {service.title}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-4 md:gap-6">
                    <span className="hidden font-mono text-[11px] uppercase tracking-[0.08em] text-secondary sm:inline">
                      {service.startingPrice ? `From ${service.startingPrice}` : "Custom quote"}
                    </span>
                    <span className="text-forest">
                      {isOpen ? (
                        <Minus className="h-5 w-5" strokeWidth={1.5} />
                      ) : (
                        <Plus className="h-5 w-5 transition-transform duration-200 group-hover:rotate-90" strokeWidth={1.5} />
                      )}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div
                    id={`service-panel-${service.slug}`}
                    className="grid grid-cols-1 gap-8 pb-8 pl-8 md:grid-cols-12 md:pb-10 md:pl-16"
                  >
                    <div className="md:col-span-6">
                      <p className="max-w-xl text-[17px] leading-relaxed text-secondary">
                        {service.shortDescription}
                      </p>

                      {service.features.length > 0 && (
                        <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {service.features.map((f) => (
                            <li key={f} className="flex items-baseline gap-2 text-sm text-ink">
                              <span className="text-forest" aria-hidden="true">—</span>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="flex flex-col justify-between gap-6 md:col-span-6 md:items-end">
                      <div className="md:text-right">
                        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
                          Technologies
                        </p>
                        <p className="mt-2 text-sm text-ink">
                          {service.technologies.join(" · ")}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-5">
                        {service.exampleProjectSlug && (
                          <Link
                            href={`/portfolio/${service.exampleProjectSlug}`}
                            className="editorial-link text-sm text-forest hover:text-ink"
                          >
                            View example <span className="editorial-arrow">↗</span>
                          </Link>
                        )}
                        <Link
                          href={`/contact?service=${encodeURIComponent(service.slug)}`}
                          className="btn-lime"
                        >
                          Request a quote <span className="editorial-arrow" aria-hidden="true">↗</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
