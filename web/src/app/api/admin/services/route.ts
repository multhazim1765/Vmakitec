import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";
import { loadServicesCatalog } from "@/lib/services-db";

const createServiceSchema = z.object({
  title: z.string().trim().min(2).max(191),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
  shortLabel: z.string().trim().min(2).max(80),
  category: z.string().trim().min(2).max(80).optional(),
  shortDescription: z.string().trim().min(5).max(1000),
  description: z.string().trim().max(4000).optional(),
  notes: z.string().trim().max(2000).optional(),
  timeline: z.string().trim().max(120).optional(),
  unitLabel: z.string().trim().max(120).default("Extra unit"),
  unitPriceInr: z.number().int().min(0).default(0),
  unitMaxQty: z.number().int().min(0).max(100).default(10),
  isMonthly: z.boolean().default(false),
  seoTitle: z.string().trim().max(191).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  startingPriceInr: z.number().int().min(0).optional(),
});

const patchServiceSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().min(2).max(191).optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  shortLabel: z.string().trim().min(2).max(80).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  shortDescription: z.string().trim().min(5).max(1000).optional(),
  description: z.string().trim().max(4000).optional(),
  notes: z.string().trim().max(2000).optional(),
  timeline: z.string().trim().max(120).nullable().optional(),
  unitLabel: z.string().trim().max(120).optional(),
  unitPriceInr: z.number().int().min(0).optional(),
  unitMaxQty: z.number().int().min(0).max(100).optional(),
  isMonthly: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
  seoTitle: z.string().trim().max(191).nullable().optional(),
  seoDescription: z.string().trim().max(320).nullable().optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
});

export async function GET() {
  const { response } = await requireApiRole(["owner", "project_manager"]);
  if (response) return response;

  try {
    const services = await loadServicesCatalog({ includeAll: true });
    return NextResponse.json({ services });
  } catch (err) {
    console.error("[admin/services:GET]", err instanceof Error ? err.message : "DB_ERROR");
    return NextResponse.json({ error: "Unable to load services." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = createServiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the service fields.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const d = parsed.data;
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [maxRows] = await conn.query<RowDataPacket[]>(
      "SELECT COALESCE(MAX(sort_order), -1) + 1 AS nextOrder FROM services"
    );
    const sortOrder = Number(maxRows[0]?.nextOrder ?? 0);
    const basePrice = d.startingPriceInr ?? 25000;
    const priceLabel = `₹${basePrice.toLocaleString("en-IN")}${d.isMonthly ? "/mo" : ""}`;

    const [ins] = await conn.execute(
      `INSERT INTO services
       (slug, title, short_label, category, short_description, description, starting_price,
        notes, timeline, unit_label, unit_price_inr, unit_max_qty, is_monthly,
        seo_title, seo_description, sort_order, is_published, status, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        d.slug,
        d.title,
        d.shortLabel,
        d.category || d.shortLabel,
        d.shortDescription,
        d.description || d.shortDescription,
        priceLabel,
        d.notes || "Domain, hosting, taxes and third-party charges are separate.",
        d.timeline || null,
        d.unitLabel,
        d.unitPriceInr,
        d.unitMaxQty,
        d.isMonthly ? 1 : 0,
        d.seoTitle || null,
        d.seoDescription || null,
        sortOrder,
        d.status === "published" ? 1 : 0,
        d.status,
        user.id,
      ]
    );
    const serviceId = (ins as { insertId: number }).insertId;

    // Seed 3 editable starter packages for immediate customization
    const defaultTiers = [
      { key: "launch", name: "Launch", price: basePrice, scope: "Focused starter scope", rec: 0 },
      { key: "growth", name: "Growth", price: Math.round(basePrice * 1.8), scope: "Expanded business scope", rec: 1 },
      { key: "signature", name: "Signature", price: Math.round(basePrice * 3.2), scope: "End-to-end tailored scope", rec: 0 },
    ];
    for (let i = 0; i < defaultTiers.length; i++) {
      const t = defaultTiers[i];
      await conn.execute(
        `INSERT INTO service_packages
         (service_id, name, tier_key, price_inr, billing_type, scope_line, is_recommended, is_custom_quote, sort_order, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 'published')`,
        [serviceId, t.name, t.key, t.price, d.isMonthly ? "monthly" : "one-time", t.scope, t.rec, i]
      );
    }

    await conn.execute(
      `INSERT INTO service_revisions (service_id, actor_id, action, snapshot_json) VALUES (?, ?, 'created', ?)`,
      [serviceId, user.id, JSON.stringify({ title: d.title, slug: d.slug, status: d.status })]
    );
    await conn.execute(
      `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
       VALUES (?, ?, 'service.created', 'service', ?, ?)`,
      [user.id, user.role || "owner", String(serviceId), JSON.stringify({ slug: d.slug, status: d.status })]
    );

    await conn.commit();
    revalidatePath("/services");
    revalidatePath("/");
    return NextResponse.json({ ok: true, id: serviceId }, { status: 201 });
  } catch (err) {
    await conn.rollback().catch(() => {});
    const code = (err as { code?: string })?.code;
    if (code === "ER_DUP_ENTRY") {
      return NextResponse.json({ error: "A service with that slug already exists." }, { status: 409 });
    }
    console.error("[admin/services:POST]", code || "DB_ERROR");
    return NextResponse.json({ error: "Unable to create service." }, { status: 500 });
  } finally {
    conn.release();
  }
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = patchServiceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const d = parsed.data;
  const sets: string[] = ["updated_by = ?"];
  const params: (string | number | null)[] = [user.id];

  const map: Array<[keyof typeof d, string]> = [
    ["title", "title"],
    ["slug", "slug"],
    ["shortLabel", "short_label"],
    ["category", "category"],
    ["shortDescription", "short_description"],
    ["description", "description"],
    ["notes", "notes"],
    ["timeline", "timeline"],
    ["unitLabel", "unit_label"],
    ["unitPriceInr", "unit_price_inr"],
    ["unitMaxQty", "unit_max_qty"],
    ["sortOrder", "sort_order"],
    ["seoTitle", "seo_title"],
    ["seoDescription", "seo_description"],
  ];
  for (const [k, col] of map) {
    if (d[k] !== undefined) {
      sets.push(`${col} = ?`);
      params.push(d[k] as string | number | null);
    }
  }
  if (d.isMonthly !== undefined) {
    sets.push("is_monthly = ?");
    params.push(d.isMonthly ? 1 : 0);
  }
  if (d.isFeatured !== undefined) {
    sets.push("is_featured = ?");
    params.push(d.isFeatured ? 1 : 0);
  }
  if (d.status !== undefined) {
    sets.push("status = ?", "is_published = ?");
    params.push(d.status, d.status === "published" ? 1 : 0);
    if (d.status === "archived") {
      sets.push("archived_at = NOW()");
    } else if (d.status === "published" || d.status === "draft") {
      sets.push("archived_at = NULL");
    }
  }

  params.push(d.id);
  const pool = getPool();
  await pool.execute(`UPDATE services SET ${sets.join(", ")} WHERE id = ?`, params);
  await pool.execute(
    `INSERT INTO service_revisions (service_id, actor_id, action, snapshot_json) VALUES (?, ?, 'updated', ?)`,
    [d.id, user.id, JSON.stringify({ status: d.status, title: d.title, sortOrder: d.sortOrder })]
  );
  await pool.execute(
    `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
     VALUES (?, ?, 'service.updated', 'service', ?, ?)`,
    [user.id, user.role || "owner", String(d.id), JSON.stringify({ status: d.status })]
  );

  revalidatePath("/services");
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
