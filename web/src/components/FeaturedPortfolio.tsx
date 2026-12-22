import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PortfolioProject } from "@/lib/site-data";

export function FeaturedPortfolio({ projects }: { projects: PortfolioProject[] }) {
  const environments = [
    {
      bg: "bg-midnight text-white border-white/10",
      sub: "text-white/70",
      tag: "bg-white/10 text-cyan border-cyan/30",
      btn: "bg-white text-midnight hover:bg-cyan",
    },
    {
      bg: "bg-[#FBF3E8] text-ink border-[#E7D8C4]",
      sub: "text-[#5F5548]",
      tag: "bg-white/80 text-[#9A4E15] border-[#E7D8C4]",
      btn: "bg-midnight text-white hover:bg-violet",
    },
    {
      bg: "bg-gradient-to-br from-[#EAF5FF] via-[#DCEEFF] to-[#E6E8FF] text-ink border-slate-900/10",
      sub: "text-slate-600",
      tag: "bg-white/80 text-royal border-royal/20",
      btn: "bg-royal text-white hover:bg-violet",
    },
  ];

  return (
    <section id="work" className="aurora-section bg-white">
      <div className="aurora-container">
        <div className="mb-12 md:mb-16">
          <p className="aurora-eyebrow text-violet">03 / SELECTED WORK</p>
          <h2 className="aurora-section-title mt-3 text-ink">
            Selected work.
            <br />
            <span className="text-gradient">Real-world impact</span>.
          </h2>
        </div>

        <div className="space-y-8">
          {projects.map((project, idx) => {
            const env = environments[idx % environments.length];
            const reversed = idx % 2 === 1;
            return (
              <article
                key={project.slug}
                className={`group grid grid-cols-1 gap-8 overflow-hidden rounded-[32px] border p-6 transition-shadow duration-300 hover:shadow-[0_24px_60px_-24px_rgba(8,11,20,0.2)] sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-14 ${env.bg}`}
              >
                <div className={`lg:col-span-5 ${reversed ? "lg:order-2" : "lg:order-1"}`}>
                  <span className={`inline-flex rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${env.tag}`}>
                    0{idx + 1} · {project.category}
                  </span>
                  <h3 className="font-display mt-5 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl lg:text-5xl">
                    {project.title}
                  </h3>
                  <p className={`mt-4 text-base leading-relaxed ${env.sub}`}>
                    {project.summary}
                  </p>
                  <p className={`mt-5 font-mono text-[11px] uppercase tracking-[0.06em] ${env.sub}`}>
                    {project.techStack.join(" · ")}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link
                      href={`/portfolio/${project.slug}`}
                      className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${env.btn}`}
                    >
                      View Case Study <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4 opacity-80 transition-opacity hover:opacity-100"
                      >
                        Visit Live Site ↗
                      </a>
                    )}
                  </div>
                </div>

                <div className={`lg:col-span-7 ${reversed ? "lg:order-1" : "lg:order-2"}`}>
                  <Link href={`/portfolio/${project.slug}`} className="block overflow-hidden rounded-2xl border border-black/10">
                    {project.coverImage ? (
                      <img
                        src={project.coverImage}
                        alt={project.title}
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex aspect-[16/10] flex-col justify-between bg-black/5 p-7 backdrop-blur-sm sm:p-10">
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em] opacity-60">
                          {project.industry || project.category} · {project.projectYear || "2025"}
                        </span>
                        <p className="font-display text-4xl font-semibold tracking-[-0.04em] opacity-90 sm:text-6xl">
                          {project.title.replace("VMAKITEC ", "")}
                        </p>
                        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em] opacity-60">
                          <span>{project.servicesProvided.slice(0, 2).join(" / ")}</span>
                          <span>Explore ↗</span>
                        </div>
                      </div>
                    )}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
