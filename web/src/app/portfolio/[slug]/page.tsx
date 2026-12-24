import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { coverImageProps } from "@/lib/cover-images";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SectionTransition } from "@/components/SectionTransition";
import { ProjectWorkflow } from "@/components/ProjectWorkflow";
import { getPublicProjects } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const projects = await getPublicProjects();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.title,
    description: project.summary,
  };
}

export default async function CaseStudyPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { slug } = await params;
  const { from } = await searchParams;
  const projects = await getPublicProjects();
  const currentIndex = projects.findIndex((p) => p.slug === slug);
  if (currentIndex === -1) notFound();

  const project = projects[currentIndex];
  const prevProject = projects[(currentIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(currentIndex + 1) % projects.length];
  const related = projects
    .filter((p) => p.slug !== project.slug)
    .slice(0, 2);

  const backHref = from ? `/portfolio?filter=${encodeURIComponent(from)}` : "/portfolio";
  const hasExternalUrl =
    Boolean(project.liveUrl) &&
    (project.actionType === "live_website" || project.actionType === "portal");

  const metaItems = [
    { label: "Type", value: project.projectType },
    { label: "Industry", value: project.industry },
    { label: "Year", value: project.projectYear },
    { label: "Status", value: project.status === "in_development" ? "In Development" : "Published" },
  ].filter((m) => Boolean(m.value));

  return (
    <div className="min-h-screen bg-carbon text-inverse">
      <SiteHeader />

      <main>
        {/* 01–03: Dark Carbon Hero & Preview */}
        <section className="bg-carbon-ambient pt-12 pb-16 text-inverse md:pt-20 md:pb-24">
          <div className="editorial-container">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/55">
              <Link href="/" className="hover:text-lime">Home</Link>
              <span className="mx-2">/</span>
              <Link href={backHref} className="hover:text-lime">Work</Link>
              <span className="mx-2">/</span>
              <span className="text-lime">{project.title}</span>
            </nav>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-lime">
                {project.categories.join(" · ")}
              </span>
              {project.status === "in_development" && (
                <span className="rounded-[4px] border border-lime/50 bg-lime/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-lime">
                  In Development
                </span>
              )}
            </div>

            <h1 className="mt-4 max-w-[16ch] text-4xl font-medium leading-[0.98] tracking-[-0.04em] text-inverse sm:text-6xl lg:text-7xl">
              {project.title}
              <span className="text-lime">.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-inverse/75">
              {project.summary}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {hasExternalUrl && project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-lime"
                >
                  {project.actionType === "portal" ? "Open Portal" : "Visit Live Website"}{" "}
                  <span className="editorial-arrow" aria-hidden="true">↗</span>
                </a>
              )}
              <Link href={backHref} className="btn-outline-dark">
                ← Back to Work
              </Link>
            </div>

            {project.actionNote && (
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.06em] text-inverse/55">
                {project.actionNote}
              </p>
            )}

            {/* Large Visual Preview */}
            {project.coverImage && (
              <figure className="mt-12 md:mt-16">
                <div className="overflow-hidden rounded-[8px] border border-divider-dark bg-graphite">
                  <img
                    {...coverImageProps(project.coverImage, "(min-width: 1600px) 1440px, 90vw")}
                    alt={`${project.title} full preview`}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
                {project.visualCaption && (
                  <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-[0.06em] text-inverse/55">
                    {project.visualType === "conceptual" ? "Conceptual Visual · " : ""}
                    {project.visualCaption}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Metadata Strip */}
            <dl className="mt-12 grid grid-cols-1 gap-6 border-t border-divider-dark pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {metaItems.map((item) => (
                <div key={item.label}>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-inverse/50">
                    {item.label}
                  </dt>
                  <dd className="mt-1.5 text-[15px] font-medium text-inverse">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Curved exit: Carbon → Paper */}
        <SectionTransition position="bottom" fromColor="#0B0D0C" toColor="#F8F8F3" />

        {/* 04–08: Light Paper Overview, Challenge, Contribution, Solution, Features */}
        <section className="bg-paper py-16 text-ink md:py-24">
          <div className="editorial-container">
            <div className="divide-y divide-divider-light border-y border-divider-light">
              <div className="grid grid-cols-1 gap-4 py-10 md:grid-cols-12 md:py-12">
                <h2 className="editorial-label text-forest md:col-span-4">01 / Project Overview</h2>
                <p className="max-w-2xl text-[18px] leading-[1.65] text-ink md:col-span-8">
                  {project.overview}
                </p>
              </div>

              {project.challenge && (
                <div className="grid grid-cols-1 gap-4 py-10 md:grid-cols-12 md:py-12">
                  <h2 className="editorial-label text-forest md:col-span-4">02 / The Challenge</h2>
                  <p className="max-w-2xl text-[18px] leading-[1.65] text-secondary md:col-span-8">
                    {project.challenge}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 py-10 md:grid-cols-12 md:py-12">
                <h2 className="editorial-label text-forest md:col-span-4">03 / Our Contribution</h2>
                <p className="max-w-2xl text-[18px] leading-[1.65] text-ink md:col-span-8">
                  {project.contribution}
                </p>
              </div>

              {project.approach && (
                <div className="grid grid-cols-1 gap-4 py-10 md:grid-cols-12 md:py-12">
                  <h2 className="editorial-label text-forest md:col-span-4">04 / The Solution</h2>
                  <p className="max-w-2xl text-[18px] leading-[1.65] text-secondary md:col-span-8">
                    {project.approach}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 py-10 md:grid-cols-12 md:py-12">
                <h2 className="editorial-label text-forest md:col-span-4">05 / Key Features</h2>
                <ul className="grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-8">
                  {project.features.map((feat) => (
                    <li key={feat} className="flex items-baseline gap-2.5 text-[15px] text-ink">
                      <span className="text-forest" aria-hidden="true">—</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Curved entrance: Paper → Carbon */}
        <SectionTransition position="top" fromColor="#F8F8F3" toColor="#0B0D0C" />

        {/* 09: Interactive Workflow Diagram */}
        <ProjectWorkflow
          title={project.workflowTitle}
          subtitle={project.workflowSubtitle}
          nodes={project.workflow}
        />

        {/* Curved exit: Carbon → Sage */}
        <SectionTransition position="bottom" fromColor="#0B0D0C" toColor="#EFF3E9" />

        {/* 10–14: Light Sage Technical Architecture, Stack & Implementation Status */}
        <section className="bg-paper-secondary py-16 text-ink md:py-24">
          <div className="editorial-container space-y-14">
            {/* Technical Architecture */}
            <div>
              <p className="editorial-label text-forest">06 / Technical Architecture</p>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {project.architecture.map((layer) => (
                  <div
                    key={layer.layer}
                    className="rounded-[6px] border border-divider-light bg-white p-5"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-forest">
                      {layer.layer}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink">{layer.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Verified Tech Stack */}
            <div className="border-t border-divider-light pt-10">
              <p className="editorial-label text-forest">07 / Verified Technology Stack</p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-[4px] border border-divider-light bg-white px-3.5 py-2 font-mono text-xs text-ink"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Implemented vs Planned */}
            <div className="grid grid-cols-1 gap-8 border-t border-divider-light pt-10 md:grid-cols-2">
              <div>
                <p className="editorial-label text-forest">08 / Implemented Functionality</p>
                <ul className="mt-4 space-y-2.5 text-[15px] text-ink">
                  {project.implementedItems.map((item) => (
                    <li key={item} className="flex items-baseline gap-2.5">
                      <span className="h-2 w-2 shrink-0 bg-lime" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="editorial-label text-secondary">09 / Planned &amp; Next Steps</p>
                <ul className="mt-4 space-y-2.5 text-[15px] text-secondary">
                  {project.plannedItems.map((item) => (
                    <li key={item} className="flex items-baseline gap-2.5">
                      <span className="h-2 w-2 shrink-0 border border-secondary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Development Challenges */}
            {project.developmentChallenges.length > 0 && (
              <div className="border-t border-divider-light pt-10">
                <p className="editorial-label text-forest">10 / Engineering Notes &amp; Challenges</p>
                <ul className="mt-4 max-w-3xl space-y-2.5 text-[15px] leading-relaxed text-secondary">
                  {project.developmentChallenges.map((c) => (
                    <li key={c} className="flex items-baseline gap-2.5">
                      <span className="text-forest">—</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Curved entrance: Sage → Carbon */}
        <SectionTransition position="top" fromColor="#EFF3E9" toColor="#0B0D0C" />

        {/* 15–17: Related, Prev/Next, and Contact CTA */}
        <section className="bg-carbon py-16 text-inverse md:py-24">
          <div className="editorial-container">
            <p className="editorial-label text-lime">MORE WORK</p>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/portfolio/${item.slug}`}
                  className="group overflow-hidden rounded-[6px] border border-divider-dark bg-graphite transition-colors hover:border-lime/60"
                >
                  {item.coverImage && (
                    <img
                      {...coverImageProps(item.coverImage, "(min-width: 768px) 45vw, 90vw")}
                      alt={item.title}
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                  <div className="flex items-center justify-between p-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-lime">
                        {item.category}
                      </p>
                      <p className="mt-1 text-lg font-medium text-inverse">{item.title}</p>
                    </div>
                    <span className="editorial-arrow text-lime">↗</span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-divider-dark pt-10">
              <Link
                href={`/portfolio/${prevProject.slug}`}
                className="editorial-link text-sm text-inverse/75 hover:text-lime"
              >
                ← {prevProject.title}
              </Link>
              <Link
                href={`/portfolio/${nextProject.slug}`}
                className="editorial-link text-sm font-medium text-inverse hover:text-lime"
              >
                {nextProject.title} →
              </Link>
            </div>

            <div className="mt-14 flex flex-col justify-between gap-6 border-t border-divider-dark pt-12 md:flex-row md:items-end">
              <div>
                <p className="editorial-label text-lime">START A PROJECT</p>
                <h2 className="mt-3 text-3xl font-medium tracking-[-0.03em] text-inverse md:text-5xl">
                  Have a similar project in mind<span className="text-lime">?</span>
                </h2>
              </div>
              <Link href="/contact" className="btn-lime shrink-0">
                Start a Project <span className="editorial-arrow" aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
