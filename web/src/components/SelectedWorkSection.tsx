"use client";

import { useEffect, useState } from "react";
import { coverImageProps } from "@/lib/cover-images";
import Link from "next/link";
import type { getProjectCards } from "@/lib/queries";
import { PORTFOLIO_FILTERS } from "@/lib/site-data";
import { ComingSoonProject } from "./ComingSoonProject";

interface SelectedWorkSectionProps {
  projects: Awaited<ReturnType<typeof getProjectCards>>;
  showFilters?: boolean;
  label?: string;
  dark?: boolean;
  eagerFirst?: boolean;
}

export function SelectedWorkSection({
  projects,
  showFilters = true,
  label = "01 / SELECTED WORK",
  dark = true,
  eagerFirst = false,
}: SelectedWorkSectionProps) {
  const [activeFilter, setActiveFilter] = useState<string>("All Work");

  // Restore selected filter from URL query param when returning from a case study
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const f = params.get("filter");
    if (f && PORTFOLIO_FILTERS.some((item) => item.toLowerCase() === f.toLowerCase())) {
      const match = PORTFOLIO_FILTERS.find((item) => item.toLowerCase() === f.toLowerCase());
      if (match) setActiveFilter(match);
    }
  }, []);

  const handleSelectFilter = (filter: string) => {
    setActiveFilter(filter);
    const url = new URL(window.location.href);
    if (filter === "All Work") {
      url.searchParams.delete("filter");
    } else {
      url.searchParams.set("filter", filter);
    }
    window.history.replaceState({}, "", url.toString());
  };

  const filtered =
    activeFilter === "All Work"
      ? projects
      : projects.filter((p) => {
          if (activeFilter === "Ongoing") return p.status === "in_development";
          return (
            p.categories.some((c) => c.toLowerCase() === activeFilter.toLowerCase()) ||
            p.category.toLowerCase() === activeFilter.toLowerCase()
          );
        });

  const divider = dark ? "border-divider-dark divide-divider-dark" : "border-divider-light divide-divider-light";
  const textMain = dark ? "text-inverse" : "text-ink";
  const textMuted = dark ? "text-inverse/60" : "text-secondary";
  const accentLabel = dark ? "text-lime" : "text-forest";

  return (
    <section
      id="work"
      className={`editorial-section ${dark ? "bg-carbon-ambient text-inverse" : "bg-paper text-ink"}`}
    >
      <div className="editorial-container">
        <div className="flex flex-col justify-between gap-6 pb-10 md:flex-row md:items-end md:pb-14">
          <div>
            <p className={`editorial-label ${accentLabel}`}>{label}</p>
            <h2 className={`editorial-section-title mt-3 ${textMain}`}>
              Featured work<span className="text-lime">.</span>
            </h2>
          </div>

          {showFilters && (
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex flex-wrap gap-x-5 gap-y-2.5"
            >
              {PORTFOLIO_FILTERS.map((filter) => {
                const isActive = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectFilter(filter)}
                    className={`font-mono text-[11px] uppercase tracking-[0.08em] transition-colors ${
                      isActive
                        ? dark
                          ? "border-b-2 border-lime pb-0.5 text-lime"
                          : "border-b-2 border-forest pb-0.5 text-ink"
                        : `${textMuted} hover:${textMain}`
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {filtered.length === 0 ? (
          <ComingSoonProject
            categoryName={activeFilter}
            onExploreAll={() => handleSelectFilter("All Work")}
            dark={dark}
          />
        ) : (
          <div className={`divide-y border-t ${divider}`}>
            {filtered.map((project, idx) => {
              const reversed = idx % 2 === 1;
              const hasExternalUrl =
                Boolean(project.liveUrl) &&
                (project.actionType === "live_website" || project.actionType === "portal");
              const caseStudyHref =
                activeFilter === "All Work"
                  ? `/portfolio/${project.slug}`
                  : `/portfolio/${project.slug}?from=${encodeURIComponent(activeFilter)}`;

              const previewLabel = hasExternalUrl
                ? project.actionType === "portal"
                  ? "Open Portal ↗"
                  : "Visit Website ↗"
                : "View Project →";

              return (
                <article
                  key={project.slug}
                  className="group grid grid-cols-1 gap-8 py-12 md:grid-cols-12 md:items-center md:gap-12 md:py-16"
                >
                  {/* 60% Visual Column — real high-res image, NO duplicated project title */}
                  <div className={`md:col-span-7 ${reversed ? "md:order-2" : "md:order-1"}`}>
                    {hasExternalUrl && project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${project.title} live website`}
                        className="relative block overflow-hidden rounded-[6px] border border-divider-dark bg-graphite"
                      >
                        <img
                          {...coverImageProps(project.coverImage || "", "(min-width: 1600px) 820px, (min-width: 768px) 51vw, 90vw")}
                          alt={`${project.title} preview`}
                          loading={idx === 0 && eagerFirst ? "eager" : "lazy"}
                          className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 flex items-end justify-end bg-carbon/0 p-4 transition-colors duration-300 group-hover:bg-carbon/35">
                          <span className="translate-y-2 rounded-[4px] bg-carbon/90 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-lime opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                            {previewLabel}
                          </span>
                        </div>
                      </a>
                    ) : (
                      <Link
                        href={caseStudyHref}
                        aria-label={`View ${project.title} case study`}
                        className="relative block overflow-hidden rounded-[6px] border border-divider-dark bg-graphite"
                      >
                        <img
                          {...coverImageProps(project.coverImage || "", "(min-width: 1600px) 820px, (min-width: 768px) 51vw, 90vw")}
                          alt={`${project.title} conceptual preview`}
                          loading={idx === 0 && eagerFirst ? "eager" : "lazy"}
                          className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 flex items-end justify-end bg-carbon/0 p-4 transition-colors duration-300 group-hover:bg-carbon/35">
                          <span className="translate-y-2 rounded-[4px] bg-carbon/90 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-lime opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                            {previewLabel}
                          </span>
                        </div>
                      </Link>
                    )}

                    {project.visualCaption && (
                      <p className={`mt-2.5 font-mono text-[10px] uppercase tracking-[0.05em] ${textMuted}`}>
                        {project.visualType === "conceptual" ? "Conceptual Visual · " : ""}
                        {project.visualCaption}
                      </p>
                    )}
                  </div>

                  {/* 40% Editorial Metadata Column */}
                  <div className={`flex flex-col justify-between md:col-span-5 ${reversed ? "md:order-1" : "md:order-2"}`}>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`font-mono text-[11px] uppercase tracking-[0.08em] ${accentLabel}`}>
                        {String(idx + 1).padStart(2, "0")} / {String(filtered.length).padStart(2, "0")}
                      </span>
                      {project.status === "in_development" && (
                        <span className="rounded-[4px] border border-lime/50 bg-lime/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-lime">
                          In Development
                        </span>
                      )}
                    </div>

                    <Link
                      href={caseStudyHref}
                      className="mt-4 inline-flex items-baseline gap-2"
                    >
                      <h3
                        className={`editorial-project-title transition-colors ${textMain} ${
                          dark ? "group-hover:text-lime" : "group-hover:text-forest"
                        }`}
                      >
                        {project.title}
                      </h3>
                      <span className={`editorial-arrow text-xl ${accentLabel}`}>↗</span>
                    </Link>

                    <p className={`mt-4 max-w-md text-[16px] leading-relaxed ${textMuted}`}>
                      {project.summary}
                    </p>

                    <dl className={`mt-7 divide-y border-y text-sm ${divider}`}>
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className={`font-mono text-[11px] uppercase tracking-[0.08em] ${textMuted}`}>
                          Category
                        </dt>
                        <dd className={`text-right ${textMain}`}>
                          {project.categories.join(" / ")}
                        </dd>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 py-3">
                        <dt className={`font-mono text-[11px] uppercase tracking-[0.08em] ${textMuted}`}>
                          Technology
                        </dt>
                        <dd className={`text-right ${textMain}`}>
                          {project.techStack.slice(0, 3).join(", ")}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-6 flex flex-wrap items-center gap-6">
                      <Link
                        href={caseStudyHref}
                        className={`editorial-link text-sm font-medium ${textMain}`}
                      >
                        Read case study <span className={`editorial-arrow ${accentLabel}`}>↗</span>
                      </Link>

                      {hasExternalUrl && project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`editorial-link text-sm ${textMuted} hover:text-lime`}
                        >
                          {project.actionType === "portal" ? "Open Portal" : "Live Site"}{" "}
                          <span className="editorial-arrow">↗</span>
                        </a>
                      )}
                    </div>

                    {project.actionNote && (
                      <p className={`mt-2.5 font-mono text-[10px] uppercase tracking-[0.06em] ${textMuted}`}>
                        {project.actionNote}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
