import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool, query } from "@/lib/db";
import { leadUpdateSchema } from "@/lib/validation";

export async function GET() {
  const { response } = await requireApiRole(["owner", "project_manager"]);
  if (response) return response;

  const rows = await query(
    "SELECT id, name, email, phone, company_name, service, budget, description, status, assigned_to, converted_client_id, converted_project_id, source, created_at FROM leads ORDER BY created_at DESC LIMIT 100"
  );
  return NextResponse.json({ leads: rows });
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid lead id is required." }, { status: 400 });
  }

  const parsed = leadUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 422 });
  }

  const pool = getPool();
  const sets: string[] = [];
  const params: unknown[] = [];

  if (parsed.data.status !== undefined) {
    sets.push("status = ?");
    params.push(parsed.data.status);
  }
  if (parsed.data.assignedTo !== undefined) {
    sets.push("assigned_to = ?");
    params.push(parsed.data.assignedTo);
  }
  if (sets.length === 0) {
    return NextResponse.json({ error: "No fields to update." }, { status: 400 });
  }

  params.push(id);
  await pool.execute(`UPDATE leads SET ${sets.join(", ")} WHERE id = ?`, params as (string | number | null)[]);
  await pool.execute(
    `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
     VALUES (?, ?, 'lead.updated', 'lead', ?, ?)`,
    [user.id, user.role || "unknown", String(id), JSON.stringify(parsed.data)]
  );

  return NextResponse.json({ ok: true });
}
