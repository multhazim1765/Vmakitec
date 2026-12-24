import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";
import { assigneeScope } from "@/lib/project-scope";

export async function GET() {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;
  const filter = assigneeScope(user);
  const [users] = await getPool().query<RowDataPacket[]>(
    `SELECT u.id, u.name, u.role FROM \`user\` u
     WHERE u.isActive = 1 AND u.archived_at IS NULL AND ${filter.sql}
     ORDER BY u.name`, filter.args
  );
  return NextResponse.json({
    managers: users.filter(u => u.role === "owner" || u.role === "project_manager"),
    employees: users,
  });
}
