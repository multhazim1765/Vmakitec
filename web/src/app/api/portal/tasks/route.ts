import { projectScope, validAssignee } from "@/lib/project-scope";
import type { PoolConnection } from "mysql2/promise";
import type { SessionUser } from "@/lib/auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";

const createTaskSchema = z.object({
  projectId: z.number().int().positive(),
  title: z.string().trim().min(2).max(191),
  description: z.string().trim().max(2000).optional(),
  assignedTo: z.string().trim().min(1).max(64).nullable().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  status: z.literal("todo").default("todo"),
  dueDate: z.string().trim().max(20).nullable().optional(),
});

const patchTaskSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().min(2).max(191).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  assignedTo: z.string().trim().min(1).max(64).nullable().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  status: z.enum(["todo", "in_progress", "review", "done"]).optional(),
  dueDate: z.string().trim().max(20).nullable().optional(),
});

async function recalculateProjectProgress(pool: PoolConnection, projectId: number) {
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
    const scope = projectScope(user);
    conditions.push(scope.sql);
    const params = [...scope.args];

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

function problem(error: string, status = 403) {
  return NextResponse.json({ error }, { status });
}

// Serialize changes to one project's tasks and recompute progress in the same transaction.
async function changeTask(
  user: SessionUser,
  projectId: number,
  work: (db: PoolConnection) => Promise<Response>
) {
  const db = await getPool().getConnection();
  try {
    await db.beginTransaction();
    const scope = projectScope(user);
    const [project] = await db.execute<RowDataPacket[]>(
      `SELECT p.id FROM internal_projects p WHERE p.id = ? AND ${scope.sql} FOR UPDATE`,
      [projectId, ...scope.args]
    );
    const result = project.length ? await work(db) : problem("Project unavailable.");
    if (result.ok) {
      await recalculateProjectProgress(db, projectId);
      await db.commit();
    } else {
      await db.rollback();
    }
    return result;
  } catch (err) {
    await db.rollback();
    console.error("[tasks]", (err as { code?: string }).code || "DB_ERROR");
    return problem("Unable to save the task. Refresh and try again.", 500);
  } finally {
    db.release();
  }
}

async function notifyAssignee(db: PoolConnection, id: string, title: string, actor: SessionUser) {
  await db.execute(
    `INSERT INTO notifications (user_id, title, body, link_url, type)
     VALUES (?, ?, ?, '/dashboard?module=tasks', 'task')`,
    [id, "Task assigned", actor.name + " assigned you " + title]
  );
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;
  const parsed = createTaskSchema.strict().safeParse(await request.json().catch(() => null));
  if (!parsed.success) return problem("Invalid task details. New tasks start in To Do.", 422);
  const d = parsed.data;
  return changeTask(user, d.projectId, async db => {
    if (d.assignedTo && !(await validAssignee(db, user, d.projectId, d.assignedTo))) {
      return problem("Select an active team member for this project.");
    }
    // Prevent accidental duplicate task creation from rapid double/triple clicks (5s window)
    const recentCutoff = new Date(Date.now() - 5000).toISOString().slice(0, 19).replace("T", " ");
    const [dups] = await db.execute<RowDataPacket[]>(
      `SELECT id FROM tasks
       WHERE project_id = ? AND LOWER(title) = LOWER(?) AND COALESCE(assigned_to, '') = COALESCE(?, '')
         AND created_at >= ?
       LIMIT 1`,
      [d.projectId, d.title, d.assignedTo || null, recentCutoff]
    );
    if (dups.length > 0) {
      return problem("This task was just created. Please wait a moment.", 409);
    }
    const [ins] = await db.execute(
      `INSERT INTO tasks (project_id, title, description, assigned_to, priority, status, due_date, created_by)
       VALUES (?, ?, ?, ?, ?, 'todo', ?, ?)`,
      [d.projectId, d.title, d.description || null, d.assignedTo || null, d.priority, d.dueDate || null, user.id]
    );
    if (d.assignedTo) await notifyAssignee(db, d.assignedTo, d.title, user);
    return NextResponse.json({ ok: true, id: (ins as {insertId: number}).insertId }, {status: 201});
  });
}

export async function DELETE(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return problem("Valid task id required.", 400);

  const [rows] = await getPool().execute<RowDataPacket[]>(
    "SELECT id, project_id FROM tasks WHERE id = ? LIMIT 1",
    [id]
  );
  if (!rows.length) return problem("Task not found.", 404);
  const projectId = Number(rows[0].project_id);

  return changeTask(user, projectId, async db => {
    await db.execute("DELETE FROM tasks WHERE id = ?", [id]);
    return NextResponse.json({ ok: true });
  });
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee"]);
  if (response || !user) return response!;
  const parsed = patchTaskSchema.strict().safeParse(await request.json().catch(() => null));
  if (!parsed.success) return problem("Invalid task changes.", 422);
  const d = parsed.data;
  if (user.role === "employee" && (Object.keys(d).some(k => k !== "id" && k !== "status") ||
      !["in_progress", "review"].includes(d.status || ""))) {
    return problem("Employees can start and submit their own tasks.");
  }
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT project_id FROM tasks WHERE id = ?", [d.id]);
  if (!rows.length) return problem("Task unavailable.");
  const projectId = Number(rows[0].project_id);
  return changeTask(user, projectId, async db => {
    const [tasks] = await db.execute<RowDataPacket[]>(
      "SELECT assigned_to, status, title FROM tasks WHERE id = ? AND project_id = ? FOR UPDATE",
      [d.id, projectId]
    );
    const t = tasks[0];
    if (!t || (user.role === "employee" && (t.assigned_to !== user.id || t.status === "done"))) {
      return problem("Task unavailable or already approved.");
    }
    if (d.status === "done" && t.status !== "review") return problem("Submit for review before approval.", 409);
    if (user.role === "employee" && d.status === "review" && t.status !== "in_progress") {
      return problem("Start the task before submitting for review.", 409);
    }
    const reassign = d.assignedTo !== undefined && d.assignedTo !== t.assigned_to;
    if (reassign && (t.status === "done" || d.status)) return problem("Reopen the task before reassignment.", 409);
    if (reassign && d.assignedTo && !(await validAssignee(db, user, projectId, d.assignedTo))) {
      return problem("Select an active team member for this project.");
    }
    const columns = {title:"title", description:"description", priority:"priority", assignedTo:"assigned_to", dueDate:"due_date", status:"status"};
    const sets: string[] = [];
    const args: (string | number | null)[] = [];
    for (const key of Object.keys(columns) as (keyof typeof columns)[]) {
      const value = d[key];
      if (value !== undefined) {
        sets.push(columns[key] + " = ?");
        args.push(value);
      }
    }
    if (!sets.length) return problem("Nothing to update.", 400);
    if (reassign) sets.push("status = 'todo'");
    await db.execute("UPDATE tasks SET " + sets.join(", ") + " WHERE id = ?", [...args, d.id]);
    if (reassign && d.assignedTo) await notifyAssignee(db, d.assignedTo, d.title || t.title, user);
    if (d.status === "review" && t.status !== "review") {
      await db.execute(
        `INSERT INTO notifications (user_id, title, body, link_url, type)
         SELECT u.id, 'Task ready for review', ?, '/dashboard?module=tasks', 'task_review'
         FROM \`user\` u JOIN internal_projects p ON p.id = ?
         WHERE u.isActive = 1 AND u.archived_at IS NULL AND u.id <> ?
         AND (u.role = 'owner' OR (u.role = 'project_manager' AND
          (p.manager_id = u.id OR EXISTS (SELECT 1 FROM project_members pm
           WHERE pm.project_id = p.id AND pm.user_id = u.id AND pm.member_role = 'manager'))))`,
        [user.name + " submitted " + t.title, projectId, user.id]
      );
    }
    return NextResponse.json({ok:true});
  });
}
