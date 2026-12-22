import type { PortfolioProject } from "@/lib/site-data";

interface ProjectVisualFrameProps {
  project: PortfolioProject;
  aspectClass?: string;
  index?: number;
}

/**
 * Renders either the project's authorized cover image or a disciplined
 * typographic editorial plate inspired by architectural print portfolios.
 * Zero fake screenshots, zero rainbow gradients.
 */
export function ProjectVisualFrame({
  project,
  aspectClass = "aspect-[16/10]",
  index = 0,
}: ProjectVisualFrameProps) {
  if (project.coverImage) {
    return (
      <div className={`relative w-full overflow-hidden bg-warm-grey ${aspectClass}`}>
        <img
          src={project.coverImage}
          alt={project.title}
          loading={index === 0 ? "eager" : "lazy"}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const isDarkPlate = index % 2 === 1;
  const bg = isDarkPlate ? "bg-dark text-paper" : "bg-warm-grey text-ink";
  const border = isDarkPlate ? "border-white/15" : "border-divider";
  const muted = isDarkPlate ? "text-white/55" : "text-secondary";

  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden border p-6 transition-transform duration-500 ease-out group-hover:scale-[1.015] md:p-10 ${bg} ${border} ${aspectClass}`}
    >
      <div className="flex items-start justify-between gap-4">
        <span className={`font-mono text-[11px] uppercase tracking-[0.08em] ${muted}`}>
          {String(index + 1).padStart(2, "0")} / {project.category}
        </span>
        {project.projectYear && (
          <span className={`font-mono text-[11px] uppercase tracking-[0.08em] ${muted}`}>
            {project.projectYear}
          </span>
        )}
      </div>

      {/* Minimal architectural geometry accent */}
      <div className="my-auto py-8">
        <div className={`mb-5 h-px w-12 ${isDarkPlate ? "bg-orange" : "bg-ink"}`} />
        <p className="max-w-md text-3xl font-medium leading-[1.02] tracking-[-0.035em] md:text-5xl">
          {project.title}
          <span className="text-orange">.</span>
        </p>
        {project.industry && (
          <p className={`mt-3 font-mono text-[11px] uppercase tracking-[0.08em] ${muted}`}>
            {project.industry}
          </p>
        )}
      </div>

      <div className={`flex items-center justify-between border-t pt-4 font-mono text-[11px] uppercase tracking-[0.08em] ${border} ${muted}`}>
        <span>{project.techStack.slice(0, 3).join(" · ")}</span>
        <span className="editorial-arrow">View Case Study ↗</span>
      </div>
    </div>
  );
}
