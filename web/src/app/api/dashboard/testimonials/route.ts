import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool, query } from "@/lib/db";

export async function GET() {
  const { response } = await requireApiRole(["owner", "project_manager"]);
  if (response) return response;

  const rows = await query(
    "SELECT id, client_name, role, company_name, project_name, feedback, is_approved, approved_at, created_at FROM testimonials ORDER BY created_at DESC"
  );
  return NextResponse.json({ testimonials: rows });
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  const approve = Boolean(body?.isApproved);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid testimonial id required." }, { status: 400 });
  }

  const pool = getPool();
  await pool.execute(
    `UPDATE testimonials SET is_approved = ?, approved_by = ?, approved_at = IF(?, NOW(), NULL) WHERE id = ?`,
    [approve ? 1 : 0, approve ? user.id : null, approve ? 1 : 0, id]
  );
  await pool.execute(
    `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
     VALUES (?, ?, ?, 'testimonial', ?, ?)`,
    [user.id, user.role || "unknown", approve ? "testimonial.approved" : "testimonial.hidden", String(id), JSON.stringify({ isApproved: approve })]
  );

  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
