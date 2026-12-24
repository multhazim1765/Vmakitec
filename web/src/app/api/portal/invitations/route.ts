import { canAccessProject } from "@/lib/project-scope";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool, isDatabaseConfigured } from "@/lib/db";
import { canInviteRole, generateOneTimeToken } from "@/lib/permissions";
import { sendInvitationEmail } from "@/lib/invitation-mailer";
import type { SendResult } from "@/lib/mailer";
import { logSubmissionError } from "@/lib/submission-error";
import type { Role } from "@/lib/validation";

const inviteSchema = z.object({
  name: z.string().trim().min(2, "Please enter a full name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(191),
  phone: z.string().trim().max(40).optional(),
  role: z.enum(["owner", "project_manager", "employee", "client"]),
  designation: z.string().trim().max(120).optional(),
  department: z.string().trim().max(120).optional(),
  companyName: z.string().trim().max(191).optional(),
  clientId: z.number().int().positive().nullable().optional(),
  reportingManagerId: z.string().trim().max(64).nullable().optional(),
  projectIds: z.array(z.number().int().positive()).max(50).default([]),
  welcomeMessage: z.string().trim().max(1000).optional(),
});

function isProdRuntime(): boolean {
  return process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production";
}

function dbErrorResponse(stage: string, err: unknown) {
  logSubmissionError(stage, err);
  const code = (err as { code?: string })?.code;
  if (code === "ER_BAD_FIELD_ERROR" || code === "ER_NO_SUCH_TABLE") {
    return NextResponse.json(
      { error: "Portal database schema update is required (migration 004). Please contact the administrator.", code: "SCHEMA_OUTDATED" },
      { status: 503 }
    );
  }
  return NextResponse.json(
    { error: "Unable to complete invitation request right now. Please try again shortly." },
    { status: 500 }
  );
}

export async function GET() {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database service unavailable." }, { status: 503 });
  }

  try {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT i.id, i.email, i.name, i.role, i.phone, i.designation, i.department, i.company_name,
              i.client_id, i.invited_by, i.expires_at, i.accepted_at, i.revoked_at, i.created_at,
              (SELECT status FROM invitation_mail_jobs m WHERE m.invitation_id = i.id ORDER BY m.id DESC LIMIT 1) AS mail_status
       FROM invitations i
       ${user.role === "project_manager" ? "WHERE i.invited_by = ?" : ""}
       ORDER BY i.created_at DESC
       LIMIT 100`,
      user.role === "project_manager" ? [user.id] : []
    );

    const now = Date.now();
    const invitations = rows.map((r) => {
      const lifecycle = r.accepted_at
        ? "accepted"
        : r.revoked_at
          ? "revoked"
          : new Date(String(r.expires_at)).getTime() < now
            ? "expired"
            : "pending";
      return { ...r, lifecycle };
    });

    return NextResponse.json({ invitations });
  } catch (err) {
    return dbErrorResponse("invitations.GET", err);
  }
}

export async function POST(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = inviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check invitation fields.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }
  const d = parsed.data;
  const email = d.email.toLowerCase();

  if (!canInviteRole(user.role as Role, d.role)) {
    return NextResponse.json(
      { error: `You are not permitted to invite a ${d.role.replace("_", " ")}.` },
      { status: 403 }
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database service unavailable." }, { status: 503 });
  }

  const pool = getPool();
  let conn;
  let invitationId = 0;
  const { raw, digest } = generateOneTimeToken();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");

  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    if (user.role === "project_manager" && (d.clientId || (d.reportingManagerId && d.reportingManagerId !== user.id))) {
      await conn.rollback();
      return NextResponse.json({error: "Only the owner can link existing accounts."}, {status:403});
    }
    for (const id of d.projectIds) {
      if (!(await canAccessProject(user, id, conn))) {
        await conn.rollback();
        return NextResponse.json({error: "Project unavailable."}, {status:403});
      }
    }
    if (d.role === "client" || d.clientId) {
      const [matches] = await conn.execute<RowDataPacket[]>(
        "SELECT id, status FROM clients WHERE LOWER(email) = ?", [email]
      );
      if (d.role !== "client" || (d.clientId && !matches.some(c => Number(c.id) === d.clientId && c.status === "active"))) {
        await conn.rollback();
        return NextResponse.json({error:"Choose an active client with this contact email."}, {status:422});
      }
      if (!d.clientId && matches.length) {
        await conn.rollback();
        return NextResponse.json({error:"Ask the owner to select the existing client record."}, {status:409});
      }
    }
    const [existingUsers] = await conn.execute<RowDataPacket[]>(
      "SELECT id FROM `user` WHERE email = ? LIMIT 1",
      [email]
    );
    if (existingUsers.length > 0) {
      await conn.rollback();
      return NextResponse.json(
        { error: "An account already exists with this email." },
        { status: 409 }
      );
    }

    const [pendingRows] = await conn.execute<RowDataPacket[]>(
      "SELECT id FROM invitations WHERE email = ? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > NOW() LIMIT 1",
      [email]
    );
    if (pendingRows.length > 0) {
      await conn.rollback();
      return NextResponse.json(
        { error: "An invitation is already pending for this email. Use Resend in the Invitations tab." },
        { status: 409 }
      );
    }

    const [ins] = await conn.execute(
      `INSERT INTO invitations
       (email, name, role, phone, designation, department, company_name, client_id, reporting_manager_id,
        project_ids_json, welcome_message, token_hash, invited_by, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        email,
        d.name,
        d.role,
        d.phone || null,
        d.designation || null,
        d.department || null,
        d.companyName || null,
        d.clientId || null,
        d.reportingManagerId || (user.role === "project_manager" ? user.id : null),
        JSON.stringify(d.projectIds),
        d.welcomeMessage || null,
        digest,
        user.id,
        expiresAt,
      ]
    );
    invitationId = (ins as { insertId: number }).insertId;

    await conn.execute(
      `INSERT INTO invitation_mail_jobs (invitation_id, recipient, status, attempt_count)
       VALUES (?, ?, 'pending', 0)`,
      [invitationId, email]
    );

    await conn.execute(
      `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
       VALUES (?, ?, 'invitation.created', 'invitation', ?, ?)`,
      [user.id, user.role || "owner", String(invitationId), JSON.stringify({ role: d.role })]
    );

    await conn.commit();
  } catch (err) {
    if (conn) await conn.rollback().catch(() => {});
    return dbErrorResponse("invitations.POST", err);
  } finally {
    if (conn) conn.release();
  }

  // Dispatch email outside transaction so SMTP errors never lose the saved invitation
  const mailResult: SendResult = await sendInvitationEmail({
    recipientEmail: email,
    recipientName: d.name,
    role: d.role,
    companyName: d.companyName,
    welcomeMessage: d.welcomeMessage,
    rawToken: raw,
    expiresHours: 24,
  }).catch((err): SendResult => {
    logSubmissionError("invitations.sendMail", err);
    return { status: "failed", errorCode: "SMTP_SEND_FAILED" };
  });

  await pool
    .execute(
      `UPDATE invitation_mail_jobs
       SET status = ?, attempt_count = attempt_count + 1, provider_message_id = ?, last_error_code = ?, last_attempt_at = NOW()
       WHERE invitation_id = ?`,
      [mailResult.status, mailResult.messageId || null, mailResult.errorCode || null, invitationId]
    )
    .catch((err) => logSubmissionError("invitations.updateMailJob", err));

  return NextResponse.json(
    {
      ok: true,
      id: invitationId,
      mailStatus: mailResult.status,
      // Never expose raw activation links in production API responses
      ...(!isProdRuntime() && mailResult.status === "simulated"
        ? { previewActivationPath: `/activate-account?token=${encodeURIComponent(raw)}` }
        : {}),
    },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const { user, response } = await requireApiRole(["owner", "project_manager"]);
  if (response || !user) return response!;

  let body: { id?: unknown; action?: unknown } | null = null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const id = Number(body?.id);
  const action = body?.action;
  if (!Number.isInteger(id) || id <= 0 || !["revoke", "resend"].includes(String(action))) {
    return NextResponse.json(
      { error: "Valid id and action ('revoke'|'resend') required." },
      { status: 400 }
    );
  }

  try {
    const pool = getPool();
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT * FROM invitations WHERE id = ? LIMIT 1",
      [id]
    );
    if (!rows.length) return NextResponse.json({ error: "Invitation not found." }, { status: 404 });
    const inv = rows[0];
    if (user.role === "project_manager" && inv.invited_by !== user.id) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
    if (inv.accepted_at) {
      return NextResponse.json({ error: "Invitation was already accepted." }, { status: 409 });
    }

    if (action === "revoke") {
      await pool.execute("UPDATE invitations SET revoked_at = NOW() WHERE id = ?", [id]);
      return NextResponse.json({ ok: true });
    }

    // Resend: rotate token digest so previous unused link becomes invalid
    const { raw, digest } = generateOneTimeToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");
    await pool.execute(
      "UPDATE invitations SET token_hash = ?, expires_at = ?, revoked_at = NULL WHERE id = ?",
      [digest, expiresAt, id]
    );

    const mailResult: SendResult = await sendInvitationEmail({
      recipientEmail: String(inv.email),
      recipientName: String(inv.name),
      role: inv.role as Role,
      companyName: inv.company_name ? String(inv.company_name) : null,
      welcomeMessage: inv.welcome_message ? String(inv.welcome_message) : null,
      rawToken: raw,
      expiresHours: 24,
    }).catch((err): SendResult => {
      logSubmissionError("invitations.resendMail", err);
      return { status: "failed", errorCode: "SMTP_SEND_FAILED" };
    });

    await pool
      .execute(
        `INSERT INTO invitation_mail_jobs (invitation_id, recipient, status, attempt_count, provider_message_id, last_error_code, last_attempt_at)
         VALUES (?, ?, ?, 1, ?, ?, NOW())`,
        [id, String(inv.email), mailResult.status, mailResult.messageId || null, mailResult.errorCode || null]
      )
      .catch((err) => logSubmissionError("invitations.resendMailJob", err));

    return NextResponse.json({
      ok: true,
      mailStatus: mailResult.status,
      ...(!isProdRuntime() && mailResult.status === "simulated"
        ? { previewActivationPath: `/activate-account?token=${encodeURIComponent(raw)}` }
        : {}),
    });
  } catch (err) {
    return dbErrorResponse("invitations.PATCH", err);
  }
}
