import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool, query } from "@/lib/db";

const updateSchema = z.object({
  status: z.enum(["new", "contacted", "qualified", "proposal", "won", "lost"]).optional(),
  bookingStatus: z.enum(["pending_review", "contacted", "confirmed", "declined"]).optional(),
  assignedTo: z.string().trim().max(64).nullable().optional(),
});

export async function GET(request: Request) {
  const { response } = await requireApiRole(["owner", "project_manager"]);
  if (response) return response;

  const { searchParams } = new URL(request.url);
  const typeFilter = searchParams.get("type");
  const refFilter = searchParams.get("ref")?.trim();

  const where: string[] = [];
  const params: (string | number)[] = [];

  if (typeFilter === "enquiry" || typeFilter === "booking") {
    where.push("l.request_type = ?");
    params.push(typeFilter);
  }
  if (refFilter) {
    where.push("l.public_ref LIKE ?");
    params.push(`%${refFilter}%`);
  }

  const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";

  const rows = await query(
    `SELECT l.id, l.public_ref, l.request_type, l.booking_status, l.name, l.email, l.phone,
            l.company_name, l.service, l.budget, l.deadline_note, l.preferred_consultation_at,
            l.selection_json, l.description, l.status, l.assigned_to, l.converted_client_id,
            l.converted_project_id, l.source, l.created_at
     FROM leads l
     ${whereClause}
     ORDER BY l.created_at DESC
     LIMIT 100`,
    params
  );

  const leadRows = Array.isArray(rows) ? (rows as Array<Record<string, unknown>>) : [];

  // Attach outbound mail job statuses cleanly when table exists
  let mailJobsByLead = new Map<number, Array<Record<string, unknown>>>();
  if (leadRows.length > 0) {
    try {
      const ids = leadRows.map((r) => Number(r.id)).filter((n) => Number.isInteger(n) && n > 0);
      if (ids.length > 0) {
        const placeholders = ids.map(() => "?").join(",");
        const jobs = await query(
          `SELECT id, lead_id, message_type, recipient, status, attempt_count,
                  last_error_code, provider_message_id, last_attempt_at, accepted_at
           FROM outbound_mail_jobs
           WHERE lead_id IN (${placeholders})`,
          ids
        );
        if (Array.isArray(jobs)) {
          for (const j of jobs as Array<Record<string, unknown>>) {
            const lid = Number(j.lead_id);
            if (!mailJobsByLead.has(lid)) mailJobsByLead.set(lid, []);
            mailJobsByLead.get(lid)!.push(j);
          }
        }
      }
    } catch {
      // Migration 002 may not yet be applied on a legacy DB; return leads safely without mailJobs
      mailJobsByLead = new Map();
    }
  }

  const enriched = leadRows.map((l) => {
    let selection = null;
    if (typeof l.selection_json === "string" && l.selection_json) {
      try {
        selection = JSON.parse(l.selection_json);
      } catch {
        selection = null;
      }
    } else if (l.selection_json && typeof l.selection_json === "object") {
      selection = l.selection_json;
    }
    return {
      ...l,
      selection,
      mailJobs: mailJobsByLead.get(Number(l.id)) || [],
    };
  });

  return NextResponse.json({ leads: enriched });
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Valid lead id is required." }, { status: 400 });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 422 });
  }

  const pool = getPool();
  const sets: string[] = [];
  const params: (string | number | null)[] = [];

  if (parsed.data.status !== undefined) {
    sets.push("status = ?");
    params.push(parsed.data.status);
  }
  if (parsed.data.bookingStatus !== undefined) {
    sets.push("booking_status = ?");
    params.push(parsed.data.bookingStatus);
  }
  if (parsed.data.assignedTo !== undefined) {
    sets.push("assigned_to = ?");
    params.push(parsed.data.assignedTo);
  }
  if (sets.length === 0) {
    return NextResponse.json({ error: "No fields to update." }, { status: 400 });
  }

  params.push(id);
  await pool.execute(`UPDATE leads SET ${sets.join(", ")} WHERE id = ?`, params);
  await pool.execute(
    `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
     VALUES (?, ?, 'lead.updated', 'lead', ?, ?)`,
    [user.id, user.role || "unknown", String(id), JSON.stringify(parsed.data)]
  );

  return NextResponse.json({ ok: true });
}
