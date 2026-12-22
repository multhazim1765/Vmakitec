import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool, query } from "@/lib/db";
import { taskCreateSchema } from "@/lib/validation";

export async function GET() {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee"]);
  if (response || !user) return response!;

  const rows =
    user.role === "employee"
      ? await query(
          `SELECT t.*, p.name AS project_name FROM tasks t
           INNER JOIN internal_projects p ON p.id = t.project_id
           WHERE t.assigned_to = ? ORDER BY t.created_at DESC`,
          [user.id]
        )
      : await query(
          `SELECT t.*, p.name AS project_name FROM tasks t
           INNER JOIN internal_projects p ON p.id = t.project_id
           ORDER BY t.created_at DESC LIMIT 100`
        );

  return NextResponse.json({ tasks: rows });
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = taskCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid task payload." }, { status: 422 });
  }

  const pool = getPool();
  const [res] = await pool.execute(
    `INSERT INTO tasks (project_id, title, description, assigned_to, priority, due_date, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      parsed.data.projectId,
      parsed.data.title,
      parsed.data.description || null,
      parsed.data.assignedTo || null,
      parsed.data.priority,
      parsed.data.dueDate || null,
      user.id,
    ]
  );
  return NextResponse.json({ ok: true, id: (res as { insertId: number }).insertId }, { status: 201 });
}
