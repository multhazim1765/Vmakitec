const SIX_STAGES = [
  {
    number: "01",
    title: "Discover",
    description:
      "We clarify business goals, audience needs, existing workflows, and technical constraints before writing a line of code.",
  },
  {
    number: "02",
    title: "Design",
    description:
      "Information architecture, wireframes, responsive layouts, and design systems shaped for clarity, contrast, and speed.",
  },
  {
    number: "03",
    title: "Develop",
    description:
      "Typed frontend and backend implementation with relational MySQL persistence, APIs, and role-based security.",
  },
  {
    number: "04",
    title: "Test",
    description:
      "Responsive viewport verification across mobile, tablet, and desktop plus end-to-end workflow and validation checks.",
  },
  {
    number: "05",
    title: "Launch",
    description:
      "Controlled production deployment with migrations, environment verification, SEO metadata, and rollback readiness.",
  },
  {
    number: "06",
    title: "Support",
    description:
      "Ongoing maintenance, feature iterations, performance tuning, and direct collaboration as your business scales.",
  },
];

export function ProcessTimeline() {
  return (
    <section id="process" className="aurora-section bg-aurora-light">
      <div className="aurora-container">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p className="aurora-eyebrow text-violet">04 / PROCESS</p>
              <h2 className="aurora-section-title mt-3 text-ink">
                From idea to <span className="text-gradient">live product</span>.
              </h2>
              <p className="mt-5 max-w-sm text-base leading-relaxed text-secondary">
                A clear six-stage delivery journey engineered for transparency, quality, and predictable execution.
              </p>
            </div>
          </div>

          <div className="relative pl-8 lg:col-span-7 lg:pl-12">
            {/* Vertical gradient progress rail */}
            <div
              aria-hidden="true"
              className="absolute bottom-2 left-2.5 top-2 w-[2px] rounded-full"
              style={{ background: "linear-gradient(180deg, #315CFF 0%, #7950FF 50%, #FF83C5 100%)" }}
            />

            <div className="space-y-6">
              {SIX_STAGES.map((stage) => (
                <div
                  key={stage.number}
                  className="relative rounded-2xl border border-slate-900/10 bg-white/80 p-6 shadow-sm backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5 sm:p-7"
                >
                  {/* Node dot on progress line */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-[29px] top-7 h-3 w-3 rounded-full border-2 border-white bg-violet shadow lg:-left-[45px]"
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink">
                      {stage.title}
                    </h3>
                    <span className="font-mono text-xs text-violet">{stage.number}</span>
                  </div>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-secondary">
                    {stage.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
