import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";
import { buildBookingEmails, buildEnquiryEmails } from "@/lib/mailer";
import { claimAndDispatchJob } from "@/lib/mail-dispatch";
import { calculateServerBooking } from "@/lib/pricing";

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  const body = await request.json().catch(() => null);
  const jobId = Number(body?.jobId);
  if (!Number.isInteger(jobId) || jobId <= 0) {
    return NextResponse.json({ error: "Valid mail job id is required." }, { status: 400 });
  }

  const pool = getPool();
  const [rows] = await pool.execute<RowDataPacket[]>(
    `SELECT j.id, j.lead_id, j.message_type, j.status,
            l.public_ref, l.request_type, l.name, l.email, l.phone,
            l.company_name, l.service, l.budget, l.deadline_note,
            l.preferred_consultation_at, l.selection_json, l.description
     FROM outbound_mail_jobs j
     JOIN leads l ON l.id = j.lead_id
     WHERE j.id = ?
     LIMIT 1`,
    [jobId]
  );

  if (!rows.length) {
    return NextResponse.json({ error: "Mail job not found." }, { status: 404 });
  }

  const job = rows[0];
  if (job.status === "smtp_accepted") {
    return NextResponse.json(
      { error: "This email was already accepted by the SMTP provider and will not be resent." },
      { status: 409 }
    );
  }
  if (job.status === "unknown") {
    return NextResponse.json(
      {
        error:
          "This job timed out with an unknown delivery outcome. Please verify manually in Resend before retrying.",
      },
      { status: 409 }
    );
  }
  if (job.status === "processing") {
    return NextResponse.json({ error: "This job is currently processing." }, { status: 409 });
  }
  if (job.status === "simulated") {
    return NextResponse.json(
      { error: "Simulated dry-run jobs cannot be resent until live SMTP is enabled." },
      { status: 409 }
    );
  }

  const reference = String(job.public_ref || `LEAD-${job.lead_id}`);
  let emails;

  if (job.request_type === "booking" && job.selection_json) {
    const sel =
      typeof job.selection_json === "string"
        ? JSON.parse(job.selection_json)
        : job.selection_json;
    const calc = calculateServerBooking({
      serviceId: sel.serviceId,
      tierIndex: sel.tierIndex,
      quantity: sel.quantity || 0,
      extraIndices: [],
      alsoIncludeIds: [],
    });
    // Preserve saved breakdown items if available
    if (Array.isArray(sel.extraItems)) calc.extraItems = sel.extraItems;
    if (typeof sel.extrasTotal === "number") calc.extrasTotal = sel.extrasTotal;
    if (typeof sel.estimatedTotal === "number") calc.estimatedTotal = sel.estimatedTotal;
    if (Array.isArray(sel.alsoInclude)) calc.alsoInclude = sel.alsoInclude;

    emails = buildBookingEmails({
      reference,
      name: String(job.name),
      email: String(job.email),
      phone: String(job.phone),
      companyName: job.company_name ? String(job.company_name) : null,
      service: String(job.service),
      budget: job.budget ? String(job.budget) : null,
      deadline: job.deadline_note ? String(job.deadline_note) : null,
      preferredConsultationAt: job.preferred_consultation_at
        ? String(job.preferred_consultation_at)
        : null,
      description: String(job.description),
      calculation: calc,
    });
  } else {
    emails = buildEnquiryEmails({
      reference,
      name: String(job.name),
      email: String(job.email),
      phone: String(job.phone),
      companyName: job.company_name ? String(job.company_name) : null,
      service: String(job.service),
      budget: job.budget ? String(job.budget) : null,
      description: String(job.description),
    });
  }

  const targetPayload = job.message_type === "staff_alert" ? emails.staff : emails.customer;
  const newStatus = await claimAndDispatchJob(pool, jobId, targetPayload);

  await pool.execute(
    `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
     VALUES (?, ?, 'mail_job.retried', 'outbound_mail_job', ?, ?)`,
    [user.id, user.role || "unknown", String(jobId), JSON.stringify({ newStatus, reference })]
  );

  return NextResponse.json({ ok: true, status: newStatus });
}
