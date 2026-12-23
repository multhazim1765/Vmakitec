import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";

export async function GET() {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const [users] = await getPool().query<RowDataPacket[]>(
    `SELECT id, name, email, role, designation
     FROM \`user\`
     WHERE isActive = 1 AND role IN ('owner', 'project_manager', 'employee', 'client')
     ORDER BY FIELD(role, 'owner', 'project_manager', 'employee', 'client'), name ASC`
  );

  return NextResponse.json({
    managers: users.filter((u) => u.role === "owner" || u.role === "project_manager"),
    employees: users.filter((u) => u.role === "employee" || u.role === "project_manager" || u.role === "owner"),
    clients: users.filter((u) => u.role === "client"),
  });
}
