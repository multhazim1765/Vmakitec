import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";
import { convertLeadSchema } from "@/lib/validation";

/**
 * Converts a lead into a Client record + Internal Project atomically inside a MySQL transaction.
 */
export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const parsed = convertLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid conversion payload." }, { status: 422 });
  }

  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [leadRows] = await conn.execute("SELECT * FROM leads WHERE id = ? FOR UPDATE", [
      parsed.data.leadId,
    ]);
    const lead = (leadRows as Array<Record<string, unknown>>)[0];
    if (!lead) {
      await conn.rollback();
      return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    }
    if (lead.converted_client_id) {
      await conn.rollback();
      return NextResponse.json({ error: "Lead is already converted." }, { status: 409 });
    }

    const [clientRes] = await conn.execute(
      `INSERT INTO clients (company_name, contact_name, email, phone, status)
       VALUES (?, ?, ?, ?, 'active')`,
      [
        String(lead.company_name || lead.name),
        String(lead.name),
        String(lead.email),
        String(lead.phone || ""),
      ]
    );
    const clientId = (clientRes as { insertId: number }).insertId;

    const projectName = parsed.data.projectName || `${String(lead.service)} — ${String(lead.company_name || lead.name)}`;
    const [projRes] = await conn.execute(
      `INSERT INTO internal_projects (client_id, name, service_category, status, manager_id, budget, summary)
       VALUES (?, ?, ?, 'planning', ?, ?, ?)`,
      [
        clientId,
        projectName,
        String(lead.service),
        parsed.data.managerId || user.id,
        lead.budget ? String(lead.budget) : null,
        String(lead.description || ""),
      ]
    );
    const projectId = (projRes as { insertId: number }).insertId;

    await conn.execute(
      `UPDATE leads SET status = 'won', converted_client_id = ?, converted_project_id = ? WHERE id = ?`,
      [clientId, projectId, parsed.data.leadId]
    );

    await conn.execute(
      `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
       VALUES (?, ?, 'lead.converted', 'lead', ?, ?)`,
      [
        user.id,
        user.role || "unknown",
        String(parsed.data.leadId),
        JSON.stringify({ clientId, projectId }),
      ]
    );

    await conn.commit();
    return NextResponse.json({ ok: true, clientId, projectId }, { status: 201 });
  } catch (err) {
    await conn.rollback();
    console.error("[leads/convert]", err);
    return NextResponse.json({ error: "Conversion failed." }, { status: 500 });
  } finally {
    conn.release();
  }
}
