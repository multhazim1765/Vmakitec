import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";
import { getServicePageContent } from "@/lib/services-db";

const schema = z.object({
  eyebrow: z.string().trim().min(2).max(120),
  heroHeading: z.string().trim().min(2).max(191),
  heroDescription: z.string().trim().min(5).max(1000),
  customHeading: z.string().trim().min(2).max(191),
  customDescription: z.string().trim().min(2).max(320),
  customCtaLabel: z.string().trim().min(2).max(80),
  pricingDisclaimer: z.string().trim().min(5).max(1000),
  seoTitle: z.string().trim().min(2).max(191),
  seoDescription: z.string().trim().min(5).max(320),
});

export async function GET() {
  const { response } = await requireApiRole(["owner", "project_manager"]);
  if (response) return response;
  const content = await getServicePageContent();
  return NextResponse.json({ content });
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check page content fields." }, { status: 422 });
  }
  const d = parsed.data;
  await getPool().execute(
    `INSERT INTO service_page_content
     (id, eyebrow, hero_heading, hero_description, custom_heading, custom_description, custom_cta_label, pricing_disclaimer, seo_title, seo_description, updated_by)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       eyebrow = VALUES(eyebrow),
       hero_heading = VALUES(hero_heading),
       hero_description = VALUES(hero_description),
       custom_heading = VALUES(custom_heading),
       custom_description = VALUES(custom_description),
       custom_cta_label = VALUES(custom_cta_label),
       pricing_disclaimer = VALUES(pricing_disclaimer),
       seo_title = VALUES(seo_title),
       seo_description = VALUES(seo_description),
       updated_by = VALUES(updated_by)`,
    [
      d.eyebrow,
      d.heroHeading,
      d.heroDescription,
      d.customHeading,
      d.customDescription,
      d.customCtaLabel,
      d.pricingDisclaimer,
      d.seoTitle,
      d.seoDescription,
      user.id,
    ]
  );

  revalidatePath("/services");
  return NextResponse.json({ ok: true });
}
