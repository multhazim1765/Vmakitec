import { projectScope, clientScope, canAccessProject } from "@/lib/project-scope";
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
  const scope = projectScope(user);
  const fields = user.role === "owner" || user.role === "project_manager"
    ? "p.*"
    : "p.id, p.project_ref, p.name, p.service_category, p.status, p.progress_percent, p.start_date, p.due_date, p.client_summary";
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT ${fields}, c.company_name AS client_name
     FROM internal_projects p JOIN clients c ON c.id = p.client_id
     WHERE ${scope.sql} ORDER BY p.created_at DESC LIMIT 200`, scope.args
  );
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

  const managerId = d.managerId || user.id;
  if (user.role !== "owner" && managerId !== user.id) {
    return NextResponse.json({ error: "Managers can create projects only for themselves." }, { status: 403 });
  }
  const scope = clientScope(user);
  const [eligible] = await pool.execute<RowDataPacket[]>(
    `SELECT c.id FROM clients c JOIN \`user\` u ON u.id = ?
     WHERE c.id = ? AND c.status = 'active' AND ${scope.sql}
     AND u.isActive = 1 AND u.archived_at IS NULL AND u.role IN ('owner','project_manager')`,
    [managerId, d.clientId, ...scope.args]
  );
  if (!eligible.length) return NextResponse.json({ error: "Client or manager unavailable." }, { status: 403 });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [ins] = await conn.execute(
      `INSERT INTO internal_projects
       (project_ref, client_id, name, service_category, priority, status, manager_id, due_date, summary, client_summary)
       VALUES (?, ?, ?, ?, ?, 'planning', ?, ?, ?, ?)`,
      [
        ref,
        d.clientId,
        d.name,
        d.serviceCategory || null,
        d.priority,
        managerId,
        d.dueDate || null,
        d.summary || null,
        d.clientSummary || null,
      ]
    );
    const projectId = (ins as { insertId: number }).insertId;

    await conn.execute(
      "INSERT INTO project_members (project_id, user_id, member_role, assigned_by) VALUES (?, ?, 'manager', ?)",
      [projectId, managerId, user.id]
    );

    await conn.execute(
      `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
       VALUES (?, ?, 'project.created', 'project', ?, ?)`,
      [user.id, user.role || "owner", String(projectId), JSON.stringify({ ref, name: d.name })]
    );

    await conn.commit();
    return NextResponse.json({ ok: true, id: projectId, projectRef: ref }, { status: 201 });
  } catch {
    await conn.rollback();
    return NextResponse.json({ error: "Unable to create project." }, { status: 500 });
  } finally {
    conn.release();
  }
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
  if (!(await canAccessProject(user, d.id))) {
    return NextResponse.json({ error: "Project unavailable." }, { status: 403 });
  }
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
