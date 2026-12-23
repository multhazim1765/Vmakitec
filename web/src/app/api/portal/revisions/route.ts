import { NextResponse } from "next/server";
import { z } from "zod";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";
import { generateDisplayRef } from "@/lib/permissions";

const createRevisionSchema = z.object({
  projectId: z.number().int().positive(),
  title: z.string().trim().min(2).max(191),
  description: z.string().trim().min(5).max(3000),
});

export async function GET() {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee", "client"]);
  if (response || !user) return response!;

  const pool = getPool();
  let rows: RowDataPacket[];
  if (user.role === "client") {
    if (!user.clientId) return NextResponse.json({ revisions: [] });
    [rows] = await pool.query<RowDataPacket[]>(
      `SELECT r.*, p.name AS project_name
       FROM project_revisions r
       INNER JOIN internal_projects p ON p.id = r.project_id
       WHERE p.client_id = ?
       ORDER BY r.created_at DESC`,
      [user.clientId]
    );
  } else {
    [rows] = await pool.query<RowDataPacket[]>(
      `SELECT r.*, p.name AS project_name
       FROM project_revisions r
       INNER JOIN internal_projects p ON p.id = r.project_id
       ORDER BY r.created_at DESC LIMIT 100`
    );
  }
  return NextResponse.json({ revisions: rows });
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager", "client"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = createRevisionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please provide revision title and details." }, { status: 422 });
  }

  const ref = generateDisplayRef("REV");
  const pool = getPool();
  const [ins] = await pool.execute(
    `INSERT INTO project_revisions (revision_ref, project_id, requested_by, title, description, status)
     VALUES (?, ?, ?, ?, ?, 'submitted')`,
    [ref, parsed.data.projectId, user.id, parsed.data.title, parsed.data.description]
  );

  return NextResponse.json(
    { ok: true, id: (ins as { insertId: number }).insertId, revisionRef: ref },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  const status = body?.status;
  const allowed = [
    "submitted",
    "under_review",
    "assigned",
    "in_progress",
    "ready_for_review",
    "approved",
    "closed",
  ];
  if (!Number.isInteger(id) || id <= 0 || !allowed.includes(status)) {
    return NextResponse.json({ error: "Valid id and status required." }, { status: 400 });
  }

  await getPool().execute("UPDATE project_revisions SET status = ? WHERE id = ?", [status, id]);
  return NextResponse.json({ ok: true });
}
