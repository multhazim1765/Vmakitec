import { Roadmap } from "./innovation-roadmap/InnovationRoadmap";
import { TeamSection } from "./TeamSection";

/**
 * Reversible Studio view switch.
 *   - 'roadmap' (default): renders the Interactive Innovation Roadmap
 *   - 'team': restores the archived original five-member TeamSection
 *
 * Server-side selection ensures TeamSection (and its data loader) never runs
 * when STUDIO_VIEW === 'roadmap'.
 */
export const STUDIO_VIEW: "roadmap" | "team" = "roadmap";

export function StudioSpotlight({ contactHref = "/contact" }: { contactHref?: string }) {
  if (STUDIO_VIEW === "team") {
    return <TeamSection />;
  }
  return <Roadmap contactHref={contactHref} />;
}
