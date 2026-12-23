import { NextResponse } from "next/server";
import { z } from "zod";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";
import { generateDisplayRef } from "@/lib/permissions";

const createProjectSchema = z.object({
  clientId: z.number().int().positive(),
  name: z.string().trim().min(2).max(191),
  serviceCategory: z.string().trim().max(120).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  managerId: z.string().trim().max(64).optional(),
  dueDate: z.string().trim().max(20).optional(),
  summary: z.string().trim().max(3000).optional(),
  clientSummary: z.string().trim().max(3000).optional(),
});

const patchProjectSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["planning", "in_progress", "review", "completed", "on_hold"]).optional(),
  progressPercent: z.number().int().min(0).max(100).optional(),
  clientSummary: z.string().trim().max(3000).optional(),
  summary: z.string().trim().max(3000).optional(),
});

export async function GET() {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee", "client"]);
  if (response || !user) return response!;

  const pool = getPool();
  let rows: RowDataPacket[];

  if (user.role === "owner") {
    [rows] = await pool.query<RowDataPacket[]>(
      `SELECT p.*, c.company_name AS client_name
       FROM internal_projects p
       LEFT JOIN clients c ON c.id = p.client_id
       ORDER BY p.created_at DESC LIMIT 100`
    );
  } else if (user.role === "project_manager") {
    [rows] = await pool.query<RowDataPacket[]>(
      `SELECT DISTINCT p.*, c.company_name AS client_name
       FROM internal_projects p
       LEFT JOIN clients c ON c.id = p.client_id
       LEFT JOIN project_members pm ON pm.project_id = p.id
       WHERE p.manager_id = ? OR pm.user_id = ?
       ORDER BY p.created_at DESC LIMIT 100`,
      [user.id, user.id]
    );
  } else if (user.role === "employee") {
    [rows] = await pool.query<RowDataPacket[]>(
      `SELECT DISTINCT p.id, p.project_ref, p.name, p.service_category, p.status, p.progress_percent, p.due_date, p.priority, c.company_name AS client_name
       FROM internal_projects p
       LEFT JOIN clients c ON c.id = p.client_id
       INNER JOIN project_members pm ON pm.project_id = p.id
       WHERE pm.user_id = ?
       ORDER BY p.created_at DESC LIMIT 100`,
      [user.id]
    );
  } else {
    // Client: strictly their own projects, NO internal budget or internal summary
    if (!user.clientId) return NextResponse.json({ projects: [] });
    [rows] = await pool.query<RowDataPacket[]>(
      `SELECT p.id, p.project_ref, p.name, p.service_category, p.status, p.progress_percent,
              p.start_date, p.due_date, p.client_summary, c.company_name AS client_name
       FROM internal_projects p
       LEFT JOIN clients c ON c.id = p.client_id
       WHERE p.client_id = ?
       ORDER BY p.created_at DESC`,
      [user.clientId]
    );
  }

  return NextResponse.json({ projects: rows });
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid project details." }, { status: 422 });
  }
  const d = parsed.data;
  const ref = generateDisplayRef("PRJ");
  const pool = getPool();

  const [ins] = await pool.execute(
    `INSERT INTO internal_projects
     (project_ref, client_id, name, service_category, priority, status, manager_id, due_date, summary, client_summary)
     VALUES (?, ?, ?, ?, ?, 'planning', ?, ?, ?, ?)`,
    [
      ref,
      d.clientId,
      d.name,
      d.serviceCategory || null,
      d.priority,
      d.managerId || user.id,
      d.dueDate || null,
      d.summary || null,
      d.clientSummary || null,
    ]
  );
  const projectId = (ins as { insertId: number }).insertId;

  await pool.execute(
    "INSERT IGNORE INTO project_members (project_id, user_id, member_role, assigned_by) VALUES (?, ?, 'manager', ?)",
    [projectId, d.managerId || user.id, user.id]
  );

  await pool.execute(
    `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
     VALUES (?, ?, 'project.created', 'project', ?, ?)`,
    [user.id, user.role || "owner", String(projectId), JSON.stringify({ ref, name: d.name })]
  );

  return NextResponse.json({ ok: true, id: projectId, projectRef: ref }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = patchProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid project update." }, { status: 422 });
  }
  const d = parsed.data;
  const sets: string[] = [];
  const params: (string | number)[] = [];
  if (d.status !== undefined) {
    sets.push("status = ?");
    params.push(d.status);
  }
  if (d.progressPercent !== undefined) {
    sets.push("progress_percent = ?");
    params.push(d.progressPercent);
  }
  if (d.clientSummary !== undefined) {
    sets.push("client_summary = ?");
    params.push(d.clientSummary);
  }
  if (d.summary !== undefined) {
    sets.push("summary = ?");
    params.push(d.summary);
  }
  if (!sets.length) return NextResponse.json({ error: "Nothing to update." }, { status: 400 });

  params.push(d.id);
  await getPool().execute(`UPDATE internal_projects SET ${sets.join(", ")} WHERE id = ?`, params);
  return NextResponse.json({ ok: true });
}
