import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { contactEnquirySchema } from "@/lib/validation";
import { isDatabaseConfigured, getPool } from "@/lib/db";
import { buildEnquiryEmail, sendEmail } from "@/lib/mailer";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = contactEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please correct the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const data = parsed.data;
  if (data.website) {
    // Silent discard for bots triggering the honeypot
    return NextResponse.json({ ok: true, message: "Thank you. Your enquiry has been received." });
  }

  const submissionHash = crypto
    .createHash("sha256")
    .update(`${data.email.toLowerCase()}|${data.service}|${data.description.slice(0, 120)}`)
    .digest("hex");

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Enquiry storage requires an active MySQL connection. Please configure DB_HOST, DB_NAME, and DB_USER in .env.local.",
      },
      { status: 503 }
    );
  }

  const pool = getPool();
  try {
    // Duplicate submission protection within the last 10 minutes
    const [existing] = await pool.execute(
      `SELECT id FROM leads WHERE submission_hash = ? AND created_at >= (NOW() - INTERVAL 10 MINUTE) LIMIT 1`,
      [submissionHash]
    );
    if (Array.isArray(existing) && existing.length > 0) {
      return NextResponse.json(
        { error: "This enquiry was already submitted recently. Please wait a few minutes before resending." },
        { status: 409 }
      );
    }

    const [result] = await pool.execute(
      `INSERT INTO leads (name, email, phone, company_name, service, budget, description, status, submission_hash, source)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?, 'website')`,
      [
        data.name,
        data.email,
        data.phone,
        data.companyName || null,
        data.service,
        data.budget || null,
        data.description,
        submissionHash,
      ]
    );

    const leadId = (result as { insertId: number }).insertId;

    // Notify owners and project managers inside the portal
    const [managers] = await pool.execute(
      `SELECT id FROM user WHERE role IN ('owner', 'project_manager') AND isActive = 1`
    );
    if (Array.isArray(managers)) {
      for (const m of managers as { id: string }[]) {
        await pool.execute(
          `INSERT INTO notifications (user_id, title, body, link_url, type) VALUES (?, ?, ?, ?, 'lead')`,
          [
            m.id,
            `New enquiry: ${data.service}`,
            `${data.name} submitted a project enquiry for ${data.service}.`,
            `/dashboard?module=leads`,
          ]
        );
      }
    }

    // Log activity
    await pool.execute(
      `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
       VALUES (NULL, 'visitor', 'lead.created', 'lead', ?, ?)`,
      [String(leadId), JSON.stringify({ service: data.service, source: "website" })]
    );

    // Transactional email (dry-run safe in dev/test)
    await sendEmail(buildEnquiryEmail(data)).catch((err) => {
      console.error("[enquiries] Email dispatch error:", err);
    });

    return NextResponse.json(
      {
        ok: true,
        leadId,
        message: "Thank you. Your project enquiry has been saved and our team has been notified.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[enquiries] Database error:", err);
    return NextResponse.json(
      { error: "Unable to save your enquiry right now. Please try again later." },
      { status: 500 }
    );
  }
}
