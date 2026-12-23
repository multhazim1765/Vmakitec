import { NextResponse } from "next/server";
import { z } from "zod";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";

const noteSchema = z.object({
  type: z.literal("note"),
  body: z.string().trim().min(2).max(3000),
});

const followupSchema = z.object({
  type: z.literal("followup"),
  scheduledAt: z.string().trim().min(10).max(40),
  note: z.string().trim().min(2).max(320),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { response } = await requireApiRole(["owner", "project_manager"]);
  if (response) return response;

  const { id } = await context.params;
  const leadId = Number(id);
  if (!Number.isInteger(leadId) || leadId <= 0) {
    return NextResponse.json({ error: "Invalid lead id." }, { status: 400 });
  }

  const pool = getPool();
  const [leads] = await pool.execute<RowDataPacket[]>(
    "SELECT * FROM leads WHERE id = ? LIMIT 1",
    [leadId]
  );
  if (!leads.length) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }

  const [notes, followups, history, mailJobs] = await Promise.all([
    pool.execute<RowDataPacket[]>(
      "SELECT * FROM lead_notes WHERE lead_id = ? ORDER BY created_at DESC",
      [leadId]
    ),
    pool.execute<RowDataPacket[]>(
      "SELECT * FROM lead_followups WHERE lead_id = ? ORDER BY scheduled_at ASC",
      [leadId]
    ),
    pool.execute<RowDataPacket[]>(
      "SELECT * FROM lead_status_history WHERE lead_id = ? ORDER BY created_at DESC",
      [leadId]
    ),
    pool.execute<RowDataPacket[]>(
      "SELECT * FROM outbound_mail_jobs WHERE lead_id = ? ORDER BY id ASC",
      [leadId]
    ),
  ]);

  return NextResponse.json({
    lead: leads[0],
    notes: notes[0],
    followups: followups[0],
    history: history[0],
    mailJobs: mailJobs[0],
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const { id } = await context.params;
  const leadId = Number(id);
  if (!Number.isInteger(leadId) || leadId <= 0) {
    return NextResponse.json({ error: "Invalid lead id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const pool = getPool();

  if (body?.type === "note") {
    const parsed = noteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please enter a note." }, { status: 422 });
    }
    await pool.execute(
      `INSERT INTO lead_notes (lead_id, author_id, author_name, body) VALUES (?, ?, ?, ?)`,
      [leadId, user.id, user.name, parsed.data.body]
    );
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  if (body?.type === "followup") {
    const parsed = followupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please provide a valid date and reminder note." }, { status: 422 });
    }
    const dt = new Date(parsed.data.scheduledAt);
    if (Number.isNaN(dt.getTime())) {
      return NextResponse.json({ error: "Invalid follow-up date." }, { status: 422 });
    }
    const mysqlDt = dt.toISOString().slice(0, 19).replace("T", " ");
    await pool.execute(
      `INSERT INTO lead_followups (lead_id, assigned_to, scheduled_at, note, created_by) VALUES (?, ?, ?, ?, ?)`,
      [leadId, user.id, mysqlDt, parsed.data.note, user.id]
    );
    await pool.execute("UPDATE leads SET follow_up_at = ? WHERE id = ?", [mysqlDt, leadId]);
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  return NextResponse.json({ error: "Unsupported action type." }, { status: 400 });
}
