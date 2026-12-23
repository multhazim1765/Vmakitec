import { NextResponse } from "next/server";
import { z } from "zod";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";
import { sanitizeExternalUrl } from "@/lib/permissions";

const createPreviewSchema = z.object({
  projectId: z.number().int().positive(),
  title: z.string().trim().min(2).max(191),
  previewType: z.string().trim().max(60).default("staging_url"),
  version: z.string().trim().max(40).default("v1.0"),
  description: z.string().trim().max(1000).optional(),
  previewUrl: z.string().trim().min(8).max(500),
});

export async function GET() {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee", "client"]);
  if (response || !user) return response!;

  const pool = getPool();
  let rows: RowDataPacket[];
  if (user.role === "client") {
    if (!user.clientId) return NextResponse.json({ previews: [] });
    [rows] = await pool.query<RowDataPacket[]>(
      `SELECT pv.*, p.name AS project_name
       FROM project_previews pv
       INNER JOIN internal_projects p ON p.id = pv.project_id
       WHERE p.client_id = ? AND pv.approval_status = 'approved' AND pv.is_client_visible = 1
       ORDER BY pv.created_at DESC`,
      [user.clientId]
    );
  } else {
    [rows] = await pool.query<RowDataPacket[]>(
      `SELECT pv.*, p.name AS project_name
       FROM project_previews pv
       INNER JOIN internal_projects p ON p.id = pv.project_id
       ORDER BY pv.created_at DESC LIMIT 100`
    );
  }
  return NextResponse.json({ previews: rows });
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = createPreviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid preview fields." }, { status: 422 });
  }
  const safeUrl = sanitizeExternalUrl(parsed.data.previewUrl);
  if (!safeUrl) {
    return NextResponse.json({ error: "Preview URL must use http:// or https://." }, { status: 422 });
  }

  const autoApprove = user.role === "owner" || user.role === "project_manager";
  const [ins] = await getPool().execute(
    `INSERT INTO project_previews
     (project_id, title, preview_type, version, description, preview_url, submitted_by, approval_status, is_client_visible, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      parsed.data.projectId,
      parsed.data.title,
      parsed.data.previewType,
      parsed.data.version,
      parsed.data.description || null,
      safeUrl,
      user.id,
      autoApprove ? "approved" : "pending",
      0,
      null,
    ]
  );

  return NextResponse.json({ ok: true, id: (ins as { insertId: number }).insertId }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  const approvalStatus = body?.approvalStatus;
  if (!Number.isInteger(id) || id <= 0 || !["approved", "rejected"].includes(approvalStatus)) {
    return NextResponse.json({ error: "Valid id and approvalStatus required." }, { status: 400 });
  }
  const visible = approvalStatus === "approved" && Boolean(body?.isClientVisible) ? 1 : 0;
  await getPool().execute(
    `UPDATE project_previews
     SET approval_status = ?, is_client_visible = ?, reviewed_by = ?, published_at = ${visible ? "NOW()" : "NULL"}
     WHERE id = ?`,
    [approvalStatus, visible, user.id, id]
  );
  return NextResponse.json({ ok: true });
}
