import { clientScope, projectScope } from "@/lib/project-scope";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";

const createClientSchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required.").max(191),
  contactName: z.string().trim().min(2, "Contact name is required.").max(191),
  email: z.string().trim().email("Valid email is required.").max(191),
  phone: z.string().trim().max(40).optional(),
  industry: z.string().trim().max(120).optional(),
  location: z.string().trim().max(191).optional(),
  notes: z.string().trim().max(2000).optional(),
});

const patchClientSchema = z.object({
  id: z.number().int().positive(),
  companyName: z.string().trim().min(2).max(191).optional(),
  contactName: z.string().trim().min(2).max(191).optional(),
  email: z.string().trim().email().max(191).optional(),
  phone: z.string().trim().max(40).nullable().optional(),
  industry: z.string().trim().max(120).nullable().optional(),
  location: z.string().trim().max(191).nullable().optional(),
  status: z.enum(["active", "inactive", "lead"]).optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
});

export async function GET() {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const scope = clientScope(user);
  const projects = projectScope(user);
  try {
    const [rows] = await getPool().query<RowDataPacket[]>(
      `SELECT c.*,
              (SELECT COUNT(*) FROM internal_projects p WHERE p.client_id = c.id AND ${projects.sql}) AS project_count,
              (SELECT COUNT(*) FROM leads l WHERE l.email = c.email) AS lead_count
       FROM clients c WHERE ${scope.sql}
       ORDER BY c.created_at DESC
       LIMIT 200`, [...projects.args, ...scope.args]
    );
    return NextResponse.json({ clients: rows });
  } catch (err) {
    console.error("[portal/clients:GET]", (err as { code?: string })?.code || "DB_ERROR");
    return NextResponse.json({ error: "Unable to load clients." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = createClientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check client details.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }
  const d = parsed.data;
  const email = d.email.toLowerCase();
  const pool = getPool();

  try {
    const [existing] = await pool.execute<RowDataPacket[]>(
      "SELECT id FROM clients WHERE LOWER(email) = ? LIMIT 1",
      [email]
    );
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "A client with this email already exists." },
        { status: 409 }
      );
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [ins] = await conn.execute(
        `INSERT INTO clients (company_name, contact_name, email, phone, industry, location, status, notes)
         VALUES (?, ?, ?, ?, ?, ?, 'active', ?)`,
        [d.companyName, d.contactName, email, d.phone || null, d.industry || null, d.location || null, d.notes || null]
      );
      const id = (ins as { insertId: number }).insertId;

      await conn.execute(
        `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
         VALUES (?, ?, 'client.created', 'client', ?, ?)`,
        [user.id, user.role || "owner", String(id), JSON.stringify({ companyName: d.companyName })]
      );

      await conn.commit();
      return NextResponse.json({ ok: true, id }, { status: 201 });
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error("[portal/clients:POST]", (err as { code?: string })?.code || "DB_ERROR");
    return NextResponse.json({ error: "Unable to create client." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = patchClientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid client update payload." }, { status: 422 });
  }
  const d = parsed.data;
  const scope = clientScope(user);
  const [allowed] = await getPool().query<RowDataPacket[]>(
    `SELECT c.id FROM clients c WHERE c.id = ? AND ${scope.sql}`, [d.id, ...scope.args]
  );
  if (!allowed.length) return NextResponse.json({ error: "Client unavailable." }, { status: 403 });
  const sets: string[] = [];
  const params: (string | number | null)[] = [];
  const map: Array<[keyof typeof d, string]> = [
    ["companyName", "company_name"],
    ["contactName", "contact_name"],
    ["email", "email"],
    ["phone", "phone"],
    ["industry", "industry"],
    ["location", "location"],
    ["status", "status"],
    ["notes", "notes"],
  ];
  for (const [k, col] of map) {
    if (d[k] !== undefined) {
      sets.push(`${col} = ?`);
      params.push(k === "email" && typeof d[k] === "string" ? (d[k] as string).toLowerCase() : (d[k] as string | number | null));
    }
  }
  if (!sets.length) return NextResponse.json({ error: "Nothing to update." }, { status: 400 });

  params.push(d.id);
  const pool = getPool();
  await pool.execute(`UPDATE clients SET ${sets.join(", ")} WHERE id = ?`, params);
  await pool.execute(
    `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
     VALUES (?, ?, 'client.updated', 'client', ?, ?)`,
    [user.id, user.role || "owner", String(d.id), JSON.stringify({ status: d.status })]
  );

  return NextResponse.json({ ok: true });
}
