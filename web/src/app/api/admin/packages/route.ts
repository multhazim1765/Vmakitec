import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";

const patchPackageSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(1).max(80).optional(),
  priceInr: z.number().int().min(0).max(100_000_000).optional(),
  billingType: z.enum(["one-time", "monthly"]).optional(),
  scopeLine: z.string().trim().min(2).max(255).optional(),
  revisions: z.string().trim().max(80).nullable().optional(),
  supportDuration: z.string().trim().max(80).nullable().optional(),
  deliveryTimeline: z.string().trim().max(120).nullable().optional(),
  isRecommended: z.boolean().optional(),
  isCustomQuote: z.boolean().optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
  features: z.array(z.string().trim().min(1).max(255)).max(20).optional(),
});

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = patchPackageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid package update.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const d = parsed.data;
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [pkgRows] = await conn.execute<RowDataPacket[]>(
      "SELECT service_id, billing_type FROM service_packages WHERE id = ? LIMIT 1",
      [d.id]
    );
    if (!pkgRows.length) {
      await conn.rollback();
      return NextResponse.json({ error: "Package not found." }, { status: 404 });
    }
    const serviceId = Number(pkgRows[0].service_id);

    const sets: string[] = [];
    const params: (string | number | null)[] = [];
    if (d.name !== undefined) {
      sets.push("name = ?");
      params.push(d.name);
    }
    if (d.priceInr !== undefined) {
      sets.push("price_inr = ?");
      params.push(d.priceInr);
    }
    if (d.billingType !== undefined) {
      sets.push("billing_type = ?");
      params.push(d.billingType);
    }
    if (d.scopeLine !== undefined) {
      sets.push("scope_line = ?");
      params.push(d.scopeLine);
    }
    if (d.revisions !== undefined) {
      sets.push("revisions = ?");
      params.push(d.revisions);
    }
    if (d.supportDuration !== undefined) {
      sets.push("support_duration = ?");
      params.push(d.supportDuration);
    }
    if (d.deliveryTimeline !== undefined) {
      sets.push("delivery_timeline = ?");
      params.push(d.deliveryTimeline);
    }
    if (d.isRecommended !== undefined) {
      sets.push("is_recommended = ?");
      params.push(d.isRecommended ? 1 : 0);
    }
    if (d.isCustomQuote !== undefined) {
      sets.push("is_custom_quote = ?");
      params.push(d.isCustomQuote ? 1 : 0);
    }
    if (d.status !== undefined) {
      sets.push("status = ?");
      params.push(d.status);
    }

    if (sets.length > 0) {
      params.push(d.id);
      await conn.execute(`UPDATE service_packages SET ${sets.join(", ")} WHERE id = ?`, params);
    }

    if (d.features !== undefined) {
      await conn.execute("DELETE FROM service_package_features WHERE package_id = ?", [d.id]);
      for (let i = 0; i < d.features.length; i++) {
        await conn.execute(
          `INSERT INTO service_package_features (package_id, feature_text, is_included, sort_order)
           VALUES (?, ?, 1, ?)`,
          [d.id, d.features[i], i]
        );
      }
    }

    // Refresh service starting_price summary based on lowest published package
    const [minRows] = await conn.execute<RowDataPacket[]>(
      `SELECT MIN(price_inr) AS minPrice, MAX(billing_type) AS billing
       FROM service_packages WHERE service_id = ? AND status = 'published'`,
      [serviceId]
    );
    if (minRows[0]?.minPrice != null) {
      const label = `₹${Number(minRows[0].minPrice).toLocaleString("en-IN")}${
        minRows[0].billing === "monthly" ? "/mo" : ""
      }`;
      await conn.execute("UPDATE services SET starting_price = ?, updated_by = ? WHERE id = ?", [
        label,
        user.id,
        serviceId,
      ]);
    }

    await conn.execute(
      `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
       VALUES (?, ?, 'package.updated', 'service_package', ?, ?)`,
      [
        user.id,
        user.role || "owner",
        String(d.id),
        JSON.stringify({ serviceId, priceInr: d.priceInr, status: d.status }),
      ]
    );

    await conn.commit();
    revalidatePath("/services");
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    await conn.rollback().catch(() => {});
    console.error("[admin/packages:PATCH]", err instanceof Error ? err.message : "DB_ERROR");
    return NextResponse.json({ error: "Unable to update package." }, { status: 500 });
  } finally {
    conn.release();
  }
}
