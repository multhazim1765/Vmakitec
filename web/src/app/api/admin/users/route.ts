import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";

const patchUserSchema = z.object({
  id: z.string().trim().min(1).max(64),
  role: z.enum(["owner", "project_manager", "employee", "client"]).optional(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const { response } = await requireApiRole(["owner"]);
  if (response) return response;

  const [rows] = await getPool().query(
    "SELECT id, name, email, role, phone, title, isActive, emailVerified, createdAt FROM `user` ORDER BY createdAt ASC"
  );
  return NextResponse.json({ users: rows });
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = patchUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid user update payload." }, { status: 422 });
  }

  if (parsed.data.id === user.id && parsed.data.isActive === false) {
    return NextResponse.json({ error: "You cannot deactivate your own account." }, { status: 400 });
  }

  const pool = getPool();
  const [targetRows] = await pool.execute(
    "SELECT email, role FROM `user` WHERE id = ? LIMIT 1",
    [parsed.data.id]
  );
  const target = Array.isArray(targetRows) ? (targetRows[0] as { email?: string; role?: string } | undefined) : undefined;
  const isPrimaryOwner = target?.email?.toLowerCase() === "vmakitec@gmail.com";

  if (isPrimaryOwner && (parsed.data.isActive === false || (parsed.data.role && parsed.data.role !== "owner"))) {
    return NextResponse.json(
      { error: "The primary Owner account (vmakitec@gmail.com) cannot be deactivated or downgraded." },
      { status: 403 }
    );
  }

  const sets: string[] = [];
  const params: (string | number)[] = [];
  if (parsed.data.role !== undefined) {
    sets.push("role = ?");
    params.push(parsed.data.role);
  }
  if (parsed.data.isActive !== undefined) {
    sets.push("isActive = ?");
    params.push(parsed.data.isActive ? 1 : 0);
  }
  if (!sets.length) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  params.push(parsed.data.id);
  await pool.execute(`UPDATE \`user\` SET ${sets.join(", ")} WHERE id = ?`, params);

  // Immediately revoke sessions when deactivating a user
  if (parsed.data.isActive === false) {
    await pool.execute("DELETE FROM session WHERE userId = ?", [parsed.data.id]);
  }

  await pool.execute(
    `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
     VALUES (?, 'owner', 'user.updated', 'user', ?, ?)`,
    [user.id, parsed.data.id, JSON.stringify({ role: parsed.data.role, isActive: parsed.data.isActive })]
  );

  return NextResponse.json({ ok: true });
}
