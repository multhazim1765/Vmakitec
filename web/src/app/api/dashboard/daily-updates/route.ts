import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool, query } from "@/lib/db";
import { dailyUpdateSchema } from "@/lib/validation";

export async function GET() {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee", "client"]);
  if (response || !user) return response!;

  if (user.role === "client") {
    if (!user.clientId) return NextResponse.json({ updates: [] });
    const rows = await query(
      `SELECT du.id, du.project_id, p.name AS project_name, du.title, du.body, du.work_date, du.approval_status, du.created_at
       FROM daily_updates du
       INNER JOIN internal_projects p ON p.id = du.project_id
       WHERE p.client_id = ? AND du.approval_status = 'approved' AND du.visible_to_client = 1
       ORDER BY du.work_date DESC, du.id DESC`,
      [user.clientId]
    );
    return NextResponse.json({ updates: rows });
  }

  const rows = await query(
    `SELECT du.*, p.name AS project_name FROM daily_updates du
     INNER JOIN internal_projects p ON p.id = du.project_id
     ${user.role === "employee" ? "WHERE du.author_id = ?" : ""}
     ORDER BY du.work_date DESC, du.id DESC LIMIT 100`,
    user.role === "employee" ? [user.id] : []
  );
  return NextResponse.json({ updates: rows });
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = dailyUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 422 });
  }

  const pool = getPool();
  const [res] = await pool.execute(
    `INSERT INTO daily_updates (project_id, author_id, title, body, work_date, approval_status)
     VALUES (?, ?, ?, ?, ?, 'pending')`,
    [parsed.data.projectId, user.id, parsed.data.title, parsed.data.body, parsed.data.workDate]
  );
  return NextResponse.json({ ok: true, id: (res as { insertId: number }).insertId }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  const status = body?.approvalStatus;
  if (!Number.isInteger(id) || id <= 0 || !["approved", "rejected"].includes(status)) {
    return NextResponse.json({ error: "Valid id and approvalStatus required." }, { status: 400 });
  }

  const pool = getPool();
  await pool.execute(
    `UPDATE daily_updates SET approval_status = ?, visible_to_client = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?`,
    [status, status === "approved" && Boolean(body?.visibleToClient) ? 1 : 0, user.id, id]
  );
  return NextResponse.json({ ok: true });
}
