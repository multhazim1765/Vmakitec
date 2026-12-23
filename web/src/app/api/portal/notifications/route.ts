import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";

export async function GET() {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee", "client"]);
  if (response || !user) return response!;

  const [rows] = await getPool().execute<RowDataPacket[]>(
    `SELECT id, title, body, link_url, type, is_read, created_at
     FROM notifications
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT 50`,
    [user.id]
  );

  const unreadCount = rows.filter((r) => Number(r.is_read) === 0).length;
  return NextResponse.json({ notifications: rows, unreadCount });
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee", "client"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => ({}));
  const pool = getPool();

  if (body?.markAll === true) {
    await pool.execute("UPDATE notifications SET is_read = 1 WHERE user_id = ?", [user.id]);
    return NextResponse.json({ ok: true });
  }

  const id = Number(body?.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid notification id required." }, { status: 400 });
  }
  await pool.execute("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?", [
    id,
    user.id,
  ]);
  return NextResponse.json({ ok: true });
}
