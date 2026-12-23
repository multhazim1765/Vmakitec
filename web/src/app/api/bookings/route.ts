import { logSubmissionError, unavailable } from "@/lib/submission-error";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { bookingRequestSchema } from "@/lib/validation";
import { isDatabaseConfigured, getPool } from "@/lib/db";
import { buildBookingEmails } from "@/lib/mailer";
import { calculateServerBooking, formatInr, generateReference } from "@/lib/pricing";
import {
  checkRateLimit,
  dispatchLeadEmails,
  getClientIp,
  insertMailJobs,
} from "@/lib/mail-dispatch";

function validatePreferredConsultation(raw: string | undefined): {
  valid: boolean;
  normalized: string | null;
  error?: string;
} {
  if (!raw || !raw.trim()) return { valid: true, normalized: null };
  const trimmed = raw.trim();

  // Accept "YYYY-MM-DDTHH:mm" (from datetime-local input) interpreted in Asia/Kolkata (+05:30)
  // or ISO string with explicit offset.
  const isoCandidate = /([zZ]|[+-]\d{2}:\d{2})$/.test(trimmed)
    ? trimmed
    : `${trimmed.length === 16 ? trimmed + ":00" : trimmed}+05:30`;

  const parsedDate = new Date(isoCandidate);
  if (Number.isNaN(parsedDate.getTime())) {
    return {
      valid: false,
      normalized: null,
      error: "Please enter a valid preferred consultation date and time.",
    };
  }

  if (parsedDate.getTime() < Date.now() + 5 * 60 * 1000) {
    return {
      valid: false,
      normalized: null,
      error: "Preferred consultation time must be in the future (Asia/Kolkata).",
    };
  }

  // Format readable IST timestamp for emails & DB note
  const formatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(parsedDate);

  return { valid: true, normalized: formatted };
}

export async function POST(request: Request) {
  try {
    return await submit(request);
  } catch (err) {
    return unavailable("bookings.prepare", err);
  }
}

async function submit(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = bookingRequestSchema.safeParse(body);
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
    return NextResponse.json({ ok: true, message: "Booking request received." });
  }

  const consultationCheck = validatePreferredConsultation(data.preferredConsultationAt);
  if (!consultationCheck.valid) {
    return NextResponse.json(
      {
        error: consultationCheck.error,
        fieldErrors: { preferredConsultationAt: [consultationCheck.error || "Invalid date."] },
      },
      { status: 422 }
    );
  }

  let calculation;
  try {
    calculation = calculateServerBooking({
      serviceId: data.serviceId,
      tierIndex: data.tierIndex,
      quantity: data.quantity,
      extraIndices: data.extraIndices,
      alsoIncludeIds: data.alsoIncludeIds,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid package selection." },
      { status: 422 }
    );
  }

  // Price-change guard: if client sent an expectedTotal and server recalculated differently, ask user to review
  if (
    !calculation.isCustom &&
    data.expectedTotal !== undefined &&
    data.expectedTotal !== null &&
    data.expectedTotal !== calculation.estimatedTotal
  ) {
    return NextResponse.json(
      {
        error: `Pricing has been updated to ${formatInr(calculation.estimatedTotal!)} (${calculation.billingPeriod}). Please review the updated estimate and submit again.`,
        recalculatedTotal: calculation.estimatedTotal,
      },
      { status: 409 }
    );
  }

  if (!isDatabaseConfigured()) {
    console.error("[bookings] Database configuration missing: DB_HOST, DB_NAME, or DB_USER is unset.");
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

  const [ipLimit, emailLimit] = await Promise.all([
    checkRateLimit(pool, `bkg:ip:${ip}`, 10, 15),
    checkRateLimit(pool, `bkg:email:${data.email.toLowerCase()}`, 5, 15),
  ]);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    return NextResponse.json(
      { error: "Too many booking requests sent recently. Please wait a few minutes before trying again." },
      { status: 429 }
    );
  }

  // Deduplication hash includes exact package selection so two different package requests
  // with identical brief text remain distinct.
  const selectionSignature = JSON.stringify({
    serviceId: calculation.service.id,
    tierIndex: calculation.tierIndex,
    quantity: calculation.quantity,
    extras: calculation.extraItems.map((e) => e.label).sort(),
    alsoInclude: [...calculation.alsoInclude].sort(),
  });

  const submissionHash = crypto
    .createHash("sha256")
    .update(`booking|${data.email.toLowerCase()}|${selectionSignature}|${data.description.slice(0, 160)}`)
    .digest("hex");

  const reference = generateReference("booking");
  const emails = buildBookingEmails({
    reference,
    name: data.name,
    email: data.email,
    phone: data.phone,
    companyName: data.companyName || null,
    service: calculation.service.title,
    budget: data.budget || null,
    deadline: data.deadline || null,
    preferredConsultationAt: consultationCheck.normalized,
    description: data.description,
    calculation,
  });

  const selectionJson = JSON.stringify({
    serviceId: calculation.service.id,
    serviceTitle: calculation.service.title,
    tierIndex: calculation.tierIndex,
    tierLabel: calculation.tierLabel,
    scopeSummary: calculation.scopeSummary,
    billingPeriod: calculation.billingPeriod,
    isCustom: calculation.isCustom,
    quantity: calculation.quantity,
    unitLabel: calculation.service.unit[0],
    baseAmount: calculation.baseAmount,
    unitsAmount: calculation.unitsAmount,
    extraItems: calculation.extraItems,
    extrasTotal: calculation.extrasTotal,
    estimatedTotal: calculation.estimatedTotal,
    alsoInclude: calculation.alsoInclude,
  });

  let conn;
  try {
    conn = await pool.getConnection();
  } catch (err) {
    return unavailable("bookings.connect", err);
  }
  let leadId = 0;
  let mailJobs = { staffJobId: 0, customerJobId: 0 };

  try {
    await conn.beginTransaction();

    const [existing] = await conn.execute(
      `SELECT id FROM leads WHERE submission_hash = ? AND created_at >= (NOW() - INTERVAL 10 MINUTE) LIMIT 1`,
      [submissionHash]
    );
    if (Array.isArray(existing) && existing.length > 0) {
      await conn.rollback();
      return NextResponse.json(
        { error: "This booking request was already submitted recently. Please wait a few minutes before resending." },
        { status: 409 }
      );
    }

    const [result] = await conn.execute(
      `INSERT INTO leads
       (public_ref, request_type, booking_status, name, email, phone, company_name, service, budget, deadline_note, preferred_consultation_at, selection_json, description, status, submission_hash, source)
       VALUES (?, 'booking', 'pending_review', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, 'services_pricing')`,
      [
        reference,
        data.name,
        data.email,
        data.phone,
        data.companyName || null,
        `${calculation.service.title} (${calculation.tierLabel})`,
        data.budget || (calculation.isCustom ? "Quote after review" : formatInr(calculation.estimatedTotal!)),
        data.deadline || null,
        consultationCheck.normalized,
        selectionJson,
        data.description,
        submissionHash,
      ]
    );

    leadId = (result as { insertId: number }).insertId;

    const [managers] = await conn.execute(
      `SELECT id FROM user WHERE role IN ('owner', 'project_manager') AND isActive = 1`
    );
    if (Array.isArray(managers)) {
      for (const m of managers as { id: string }[]) {
        await conn.execute(
          `INSERT INTO notifications (user_id, title, body, link_url, type) VALUES (?, ?, ?, ?, 'lead')`,
          [
            m.id,
            `New booking request: ${calculation.service.title}`,
            `${data.name} requested ${calculation.tierLabel} (${reference}).`,
            `/dashboard?module=leads&ref=${encodeURIComponent(reference)}`,
          ]
        );
      }
    }

    await conn.execute(
      `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
       VALUES (NULL, 'visitor', 'booking.created', 'lead', ?, ?)`,
      [
        String(leadId),
        JSON.stringify({
          reference,
          requestType: "booking",
          serviceId: calculation.service.id,
          tierLabel: calculation.tierLabel,
          estimatedTotal: calculation.estimatedTotal,
          source: "services_pricing",
        }),
      ]
    );

    mailJobs = await insertMailJobs(conn, leadId, emails.staff.to, emails.customer.to);

    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    logSubmissionError("bookings.transaction", err);
    return NextResponse.json(
      { error: "We couldn't submit your request right now. Please try again shortly or contact us directly." },
      { status: 500 }
    );
  } finally {
    conn.release();
  }

  const mailStatus = await dispatchLeadEmails(pool, mailJobs, emails).catch((err) => {
    logSubmissionError("bookings.mailAfterCommit", err);
    return { staff: "unknown", customer: "unknown" } as const;
  });

  return NextResponse.json(
    {
      ok: true,
      leadId,
      reference,
      bookingStatus: "pending_review",
      estimate: calculation.isCustom
        ? "Quote after review"
        : `From ${formatInr(calculation.estimatedTotal!)} ${calculation.billingPeriod}`,
      mailStatus,
      message: `Booking request received. Your reference is ${reference}. Estimate only — no payment is taken. We’ll confirm availability separately.`,
    },
    { status: 201 }
  );
}
