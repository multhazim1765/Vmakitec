import { NextResponse } from "next/server";
import { z } from "zod";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";

const createTaskSchema = z.object({
  projectId: z.number().int().positive(),
  title: z.string().trim().min(2).max(191),
  description: z.string().trim().max(2000).optional(),
  assignedTo: z.string().trim().max(64).nullable().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  status: z.enum(["todo", "in_progress", "review", "done"]).default("todo"),
  dueDate: z.string().trim().max(20).nullable().optional(),
});

const patchTaskSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().min(2).max(191).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  assignedTo: z.string().trim().max(64).nullable().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  status: z.enum(["todo", "in_progress", "review", "done"]).optional(),
  dueDate: z.string().trim().max(20).nullable().optional(),
});

async function recalculateProjectProgress(projectId: number) {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total,
            SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) AS done_cnt
     FROM tasks
     WHERE project_id = ?`,
    [projectId]
  );
  const total = Number(rows[0]?.total || 0);
  const doneCnt = Number(rows[0]?.done_cnt || 0);
  if (total > 0) {
    const pct = Math.round((doneCnt / total) * 100);
    await pool.execute("UPDATE internal_projects SET progress_percent = ? WHERE id = ?", [
      pct,
      projectId,
    ]);
  }
}

export async function GET(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee"]);
  if (response || !user) return response!;

  const { searchParams } = new URL(request.url);
  const projectId = Number(searchParams.get("projectId"));
  const pool = getPool();

  try {
    const conditions: string[] = [];
    const params: (string | number)[] = [];

    if (user.role === "employee") {
      conditions.push("t.assigned_to = ?");
      params.push(user.id);
    }
    if (Number.isInteger(projectId) && projectId > 0) {
      conditions.push("t.project_id = ?");
      params.push(projectId);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT t.*, p.name AS project_name, p.project_ref, u.name AS assignee_name
       FROM tasks t
       INNER JOIN internal_projects p ON p.id = t.project_id
       LEFT JOIN \`user\` u ON u.id = t.assigned_to
       ${where}
       ORDER BY FIELD(t.status, 'in_progress', 'review', 'todo', 'done'), t.due_date ASC, t.created_at DESC
       LIMIT 200`,
      params
    );
    return NextResponse.json({ tasks: rows });
  } catch (err) {
    console.error("[portal/tasks:GET]", (err as { code?: string })?.code || "DB_ERROR");
    return NextResponse.json({ error: "Unable to load tasks." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid task details." }, { status: 422 });
  }
  const d = parsed.data;
  const pool = getPool();

  try {
    const [ins] = await pool.execute(
      `INSERT INTO tasks (project_id, title, description, assigned_to, priority, status, due_date, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        d.projectId,
        d.title,
        d.description || null,
        d.assignedTo || null,
        d.priority,
        d.status,
        d.dueDate || null,
        user.id,
      ]
    );
    const id = (ins as { insertId: number }).insertId;

    if (d.assignedTo) {
      await pool.execute(
        `INSERT INTO notifications (user_id, title, body, link_url, type)
         VALUES (?, ?, ?, '/dashboard?module=tasks', 'task')`,
        [d.assignedTo, `New task assigned: ${d.title}`, `${user.name} assigned you a ${d.priority} priority task.`]
      );
    }

    await recalculateProjectProgress(d.projectId);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error("[portal/tasks:POST]", (err as { code?: string })?.code || "DB_ERROR");
    return NextResponse.json({ error: "Unable to create task." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = patchTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid task update." }, { status: 422 });
  }
  const d = parsed.data;
  const pool = getPool();

  const [existing] = await pool.execute<RowDataPacket[]>(
    "SELECT id, project_id, assigned_to, title FROM tasks WHERE id = ? LIMIT 1",
    [d.id]
  );
  if (!existing.length) return NextResponse.json({ error: "Task not found." }, { status: 404 });
  const task = existing[0];

  // Employees may only update their own assigned tasks and cannot mark as self-approved 'done'
  if (user.role === "employee") {
    if (task.assigned_to !== user.id) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
    if (d.status === "done") {
      return NextResponse.json(
        { error: "Employees submit tasks for Review. Managers approve completion." },
        { status: 403 }
      );
    }
  }

  const sets: string[] = [];
  const params: (string | number | null)[] = [];
  if (d.title !== undefined && user.role !== "employee") {
    sets.push("title = ?");
    params.push(d.title);
  }
  if (d.description !== undefined) {
    sets.push("description = ?");
    params.push(d.description);
  }
  if (d.priority !== undefined && user.role !== "employee") {
    sets.push("priority = ?");
    params.push(d.priority);
  }
  if (d.assignedTo !== undefined && user.role !== "employee") {
    sets.push("assigned_to = ?");
    params.push(d.assignedTo);
  }
  if (d.dueDate !== undefined && user.role !== "employee") {
    sets.push("due_date = ?");
    params.push(d.dueDate);
  }
  if (d.status !== undefined) {
    sets.push("status = ?");
    params.push(d.status);
  }
  if (!sets.length) return NextResponse.json({ error: "Nothing to update." }, { status: 400 });

  params.push(d.id);
  await pool.execute(`UPDATE tasks SET ${sets.join(", ")} WHERE id = ?`, params);

  if (d.status === "review" && user.role === "employee") {
    // Notify managers/owners about task ready for review
    const [mgrs] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM `user` WHERE role IN ('owner','project_manager') AND isActive = 1"
    );
    for (const m of mgrs) {
      await pool.execute(
        `INSERT INTO notifications (user_id, title, body, link_url, type)
         VALUES (?, ?, ?, '/dashboard?module=tasks', 'task_review')`,
        [String(m.id), `Task submitted for review: ${task.title}`, `${user.name} moved "${task.title}" to Review.`]
      );
    }
  }

  await recalculateProjectProgress(Number(task.project_id));
  return NextResponse.json({ ok: true });
}
