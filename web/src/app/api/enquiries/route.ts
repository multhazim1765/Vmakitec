import { VERIFIED_SERVICES } from "@/lib/site-data";
import { logSubmissionError, unavailable } from "@/lib/submission-error";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { contactEnquirySchema } from "@/lib/validation";
import { isDatabaseConfigured, getPool } from "@/lib/db";
import { buildEnquiryEmails } from "@/lib/mailer";
import { generateReference } from "@/lib/pricing";
import {
  checkRateLimit,
  dispatchLeadEmails,
  getClientIp,
  insertMailJobs,
} from "@/lib/mail-dispatch";

export async function POST(request: Request) {
  try {
    return await submit(request);
  } catch (err) {
    return unavailable("enquiries.prepare", err);
  }
}

async function submit(request: Request) {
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
    return NextResponse.json({ ok: true, message: "Thanks, we’ve received your enquiry." });
  }

  if (data.service !== "Other" && !VERIFIED_SERVICES.some(s => s.title === data.service)) {
    return NextResponse.json(
      { error: "Please select a listed service.", fieldErrors: { service: ["Please select a listed service."] } },
      { status: 422 }
    );
  }

  if (!isDatabaseConfigured()) {
    console.error("[enquiries] Database configuration missing: DB_HOST, DB_NAME, or DB_USER is unset.");
    return NextResponse.json(
      {
        error: "We couldn't submit your request right now. Please try again shortly or contact us directly.",
        code: "SERVICE_UNAVAILABLE",
      },
      { status: 503 }
    );
  }

  const pool = getPool();
  const ip = getClientIp(request);

  // Bounded rate limiting by IP and email
  const [ipLimit, emailLimit] = await Promise.all([
    checkRateLimit(pool, `enq:ip:${ip}`, 10, 15),
    checkRateLimit(pool, `enq:email:${data.email.toLowerCase()}`, 5, 15),
  ]);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    return NextResponse.json(
      { error: "Too many enquiries sent recently. Please wait a few minutes before trying again." },
      { status: 429 }
    );
  }

  const submissionHash = crypto
    .createHash("sha256")
    .update(`enquiry|${data.email.toLowerCase()}|${data.service}|${data.description.slice(0, 160)}`)
    .digest("hex");

  const reference = generateReference("enquiry");
  const emails = buildEnquiryEmails({
    reference,
    name: data.name,
    email: data.email,
    phone: data.phone,
    companyName: data.companyName || null,
    service: data.service,
    budget: data.budget || null,
    description: data.description,
  });

  let conn;
  try {
    conn = await pool.getConnection();
  } catch (err) {
    return unavailable("enquiries.connect", err);
  }
  let leadId = 0;
  let mailJobs = { staffJobId: 0, customerJobId: 0 };

  try {
    await conn.beginTransaction();

    // Duplicate submission suppression within the last 10 minutes
    const [existing] = await conn.execute(
      `SELECT id FROM leads WHERE submission_hash = ? AND created_at >= (NOW() - INTERVAL 10 MINUTE) LIMIT 1`,
      [submissionHash]
    );
    if (Array.isArray(existing) && existing.length > 0) {
      await conn.rollback();
      return NextResponse.json(
        { error: "This enquiry was already submitted recently. Please wait a few minutes before resending." },
        { status: 409 }
      );
    }

    const [result] = await conn.execute(
      `INSERT INTO leads
       (public_ref, request_type, name, email, phone, company_name, service, budget, description, status, submission_hash, source)
       VALUES (?, 'enquiry', ?, ?, ?, ?, ?, ?, ?, 'new', ?, 'website')`,
      [
        reference,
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

    leadId = (result as { insertId: number }).insertId;

    // Notify owners and project managers inside the portal
    const [managers] = await conn.execute(
      `SELECT id FROM user WHERE role IN ('owner', 'project_manager') AND isActive = 1`
    );
    if (Array.isArray(managers)) {
      for (const m of managers as { id: string }[]) {
        await conn.execute(
          `INSERT INTO notifications (user_id, title, body, link_url, type) VALUES (?, ?, ?, ?, 'lead')`,
          [
            m.id,
            `New enquiry: ${data.service}`,
            `${data.name} submitted enquiry ${reference} for ${data.service}.`,
            `/dashboard?module=leads&ref=${encodeURIComponent(reference)}`,
          ]
        );
      }
    }

    await conn.execute(
      `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
       VALUES (NULL, 'visitor', 'lead.created', 'lead', ?, ?)`,
      [
        String(leadId),
        JSON.stringify({ reference, requestType: "enquiry", service: data.service, source: "website" }),
      ]
    );

    mailJobs = await insertMailJobs(conn, leadId, emails.staff.to, emails.customer.to);

    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    logSubmissionError("enquiries.transaction", err);
    return NextResponse.json(
      { error: "We couldn't submit your request right now. Please try again shortly or contact us directly." },
      { status: 500 }
    );
  } finally {
    conn.release();
  }

  // Post-commit bounded mail dispatch (never rolls back saved enquiry on SMTP error)
  const mailStatus = await dispatchLeadEmails(pool, mailJobs, emails).catch((err) => {
    logSubmissionError("enquiries.mailAfterCommit", err);
    return { staff: "unknown", customer: "unknown" } as const;
  });

  return NextResponse.json(
    {
      ok: true,
      leadId,
      reference,
      mailStatus,
      message: `Thanks, we’ve received your enquiry. Your reference is ${reference}.`,
    },
    { status: 201 }
  );
}
