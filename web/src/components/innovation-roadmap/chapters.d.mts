export interface RoadmapChapter {
  title: string;
  short: string;
  project: string;
  status: string;
  summary: string;
  action: string;
  steps: string[];
  note: string;
  href: string;
}

export const chapters: RoadmapChapter[];
