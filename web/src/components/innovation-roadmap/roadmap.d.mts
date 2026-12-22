import type { RoadmapChapter } from "./chapters.mjs";

export function shell(): string;
export function connect(
  root: HTMLElement | null,
  options?: {
    contactHref?: string;
    onDiscuss?: (chapter: RoadmapChapter) => void;
  }
): () => void;
