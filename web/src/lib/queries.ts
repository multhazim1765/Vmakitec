import {
  VERIFIED_PROJECTS,
  VERIFIED_SERVICES,
  VERIFIED_TEAM,
  type PortfolioProject,
  type ServiceItem,
  type TeamMember,
  type TestimonialItem,
} from "./site-data";
import { isDatabaseConfigured, query } from "./db";

function parseJsonArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map(String);
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

export async function getPublicServices(): Promise<ServiceItem[]> {
  if (!isDatabaseConfigured()) return VERIFIED_SERVICES;
  try {
    const rows = await query<{
      id: number;
      slug: string;
      title: string;
      short_description: string;
      starting_price: string | null;
      features: unknown;
      technologies: unknown;
      example_project_slug: string | null;
    }>(
      "SELECT id, slug, title, short_description, starting_price, features, technologies, example_project_slug FROM services WHERE is_published = 1 ORDER BY sort_order ASC, id ASC"
    );
    if (rows.length === 0) return VERIFIED_SERVICES;
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      shortDescription: r.short_description,
      startingPrice: r.starting_price,
      features: parseJsonArray(r.features),
      technologies: parseJsonArray(r.technologies),
      exampleProjectSlug: r.example_project_slug,
    }));
  } catch {
    return VERIFIED_SERVICES;
  }
}

export async function getPublicProjects(): Promise<PortfolioProject[]> {
  // The case studies are maintained in site-data until the CMS has full records.
  return VERIFIED_PROJECTS;
}

// Only send fields used by the listing across the server/client boundary.
export async function getProjectCards() {
  const projects = await getPublicProjects();
  return projects.map(({ slug, title, summary, category, categories, status,
    actionType, actionNote, coverImage, liveUrl, techStack, visualCaption, visualType }) => ({
    slug, title, summary, category, categories, status, actionType, actionNote,
    coverImage, liveUrl, techStack: techStack.slice(0, 3), visualCaption, visualType,
  }));
}

export async function getPublicTestimonials(): Promise<TestimonialItem[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    const rows = await query<{
      id: number;
      client_name: string;
      role: string | null;
      company_name: string | null;
      project_name: string | null;
      feedback: string;
    }>(
      "SELECT id, client_name, role, company_name, project_name, feedback FROM testimonials WHERE is_approved = 1 ORDER BY approved_at DESC, id DESC LIMIT 12"
    );
    return rows.map((r) => ({
      id: r.id,
      clientName: r.client_name,
      role: r.role,
      companyName: r.company_name,
      projectName: r.project_name,
      feedback: r.feedback,
    }));
  } catch {
    return [];
  }
}

export async function getPublicTeam(): Promise<TeamMember[]> {
  return VERIFIED_TEAM;
}
