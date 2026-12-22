import { getPublicTeam } from "@/lib/queries";

/**
 * Archived original Studio Team section ("PEOPLE / FIVE CORE MEMBERS").
 * Kept completely intact so setting STUDIO_VIEW = 'team' in StudioSpotlight.tsx
 * restores all five members, photographs, biographies, and links immediately.
 * Because data fetching happens strictly inside this Server Component,
 * zero team data is loaded or serialized when STUDIO_VIEW === 'roadmap'.
 */
export async function TeamSection() {
  const team = await getPublicTeam();

  return (
    <section
      id="people"
      className="editorial-section border-t border-divider-light bg-paper-secondary"
    >
      <div className="editorial-container">
        <p className="editorial-label mb-12 text-forest">PEOPLE / FIVE CORE MEMBERS</p>
        <div className="divide-y divide-divider-light border-y border-divider-light">
          {team.map((member, idx) => (
            <article
              key={member.id}
              className="grid grid-cols-1 gap-8 py-12 md:grid-cols-12 md:gap-12"
            >
              <div className="md:col-span-3">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-[4px] bg-white">
                  <img
                    src={member.photo}
                    alt={member.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top grayscale transition-all duration-300 hover:grayscale-0"
                  />
                </div>
              </div>
              <div className="md:col-span-9">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-secondary">
                  {String(idx + 1).padStart(2, "0")} / {member.location}
                </p>
                <h2 className="mt-2 text-3xl font-medium tracking-[-0.03em] text-ink md:text-4xl">
                  {member.name}
                </h2>
                <p className="mt-1 font-mono text-xs uppercase tracking-[0.06em] text-forest">
                  {member.role}
                </p>
                <p className="mt-1 text-sm text-secondary">{member.title}</p>
                <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-secondary">
                  {member.summary}
                </p>
                <div className="mt-6 flex flex-wrap gap-6 text-sm">
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="editorial-link text-ink"
                  >
                    LinkedIn ↗
                  </a>
                  <a
                    href={member.github}
                    target="_blank"
                    rel="noreferrer"
                    className="editorial-link text-secondary hover:text-ink"
                  >
                    GitHub ↗
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
