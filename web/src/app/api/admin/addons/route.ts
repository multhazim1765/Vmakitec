import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";

const createAddonSchema = z.object({
  serviceId: z.number().int().positive(),
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().max(320).optional(),
  priceInr: z.number().int().min(0).max(10_000_000),
  pricingUnit: z.string().trim().max(60).default("flat"),
  isEnabled: z.boolean().default(true),
});

const patchAddonSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().max(320).nullable().optional(),
  priceInr: z.number().int().min(0).max(10_000_000).optional(),
  pricingUnit: z.string().trim().max(60).optional(),
  isEnabled: z.boolean().optional(),
});

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = createAddonSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid customization option." }, { status: 422 });
  }
  const d = parsed.data;
  const addonKey = d.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70);

  const pool = getPool();
  const [ins] = await pool.execute(
    `INSERT INTO service_addons
     (service_id, addon_key, name, description, price_inr, pricing_unit, is_enabled)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [d.serviceId, `${addonKey}-${Date.now().toString(36).slice(-4)}`, d.name, d.description || null, d.priceInr, d.pricingUnit, d.isEnabled ? 1 : 0]
  );

  await pool.execute(
    `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
     VALUES (?, ?, 'addon.created', 'service_addon', ?, ?)`,
    [user.id, user.role || "owner", String((ins as { insertId: number }).insertId), JSON.stringify({ serviceId: d.serviceId, name: d.name })]
  );

  revalidatePath("/services");
  return NextResponse.json({ ok: true, id: (ins as { insertId: number }).insertId }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = patchAddonSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 422 });
  }
  const d = parsed.data;
  const sets: string[] = [];
  const params: (string | number | null)[] = [];
  if (d.name !== undefined) {
    sets.push("name = ?");
    params.push(d.name);
  }
  if (d.description !== undefined) {
    sets.push("description = ?");
    params.push(d.description);
  }
  if (d.priceInr !== undefined) {
    sets.push("price_inr = ?");
    params.push(d.priceInr);
  }
  if (d.pricingUnit !== undefined) {
    sets.push("pricing_unit = ?");
    params.push(d.pricingUnit);
  }
  if (d.isEnabled !== undefined) {
    sets.push("is_enabled = ?");
    params.push(d.isEnabled ? 1 : 0);
  }
  if (!sets.length) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  params.push(d.id);
  const pool = getPool();
  await pool.execute(`UPDATE service_addons SET ${sets.join(", ")} WHERE id = ?`, params);
  await pool.execute(
    `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
     VALUES (?, ?, 'addon.updated', 'service_addon', ?, ?)`,
    [user.id, user.role || "owner", String(d.id), JSON.stringify(d)]
  );

  revalidatePath("/services");
  return NextResponse.json({ ok: true });
}
