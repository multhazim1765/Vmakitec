import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "better-auth/crypto";
import type { RowDataPacket } from "mysql2/promise";
import { getPool } from "@/lib/db";
import { generateDisplayRef, hashToken } from "@/lib/permissions";

const activateSchema = z.object({
  token: z.string().trim().min(20).max(200),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

/**
 * Read-only validation: opening the activation link MUST NOT consume the token
 * (email security scanners may prefetch URLs).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawToken = searchParams.get("token") || "";
  if (rawToken.length < 20) {
    return NextResponse.json({ valid: false, error: "Invalid activation link." }, { status: 400 });
  }

  const digest = hashToken(rawToken);
  const [rows] = await getPool().execute<RowDataPacket[]>(
    `SELECT name, email, role, company_name, expires_at, accepted_at, revoked_at
     FROM invitations WHERE token_hash = ? LIMIT 1`,
    [digest]
  );

  if (!rows.length) {
    return NextResponse.json({ valid: false, error: "Invitation not found." }, { status: 404 });
  }
  const inv = rows[0];
  if (inv.accepted_at) {
    return NextResponse.json({ valid: false, error: "This invitation has already been used." }, { status: 410 });
  }
  if (inv.revoked_at) {
    return NextResponse.json({ valid: false, error: "This invitation has been revoked." }, { status: 410 });
  }
  if (new Date(String(inv.expires_at)).getTime() < Date.now()) {
    return NextResponse.json({ valid: false, error: "This invitation has expired." }, { status: 410 });
  }

  return NextResponse.json({
    valid: true,
    name: inv.name,
    email: inv.email,
    role: inv.role,
    companyName: inv.company_name || null,
    expiresAt: inv.expires_at,
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = activateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid activation details." },
      { status: 422 }
    );
  }

  const digest = hashToken(parsed.data.token);
  const pool = getPool();
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute<RowDataPacket[]>(
      "SELECT * FROM invitations WHERE token_hash = ? FOR UPDATE",
      [digest]
    );
    if (!rows.length) {
      await conn.rollback();
      return NextResponse.json({ error: "Invitation not found." }, { status: 404 });
    }
    const inv = rows[0];
    if (inv.accepted_at) {
      await conn.rollback();
      return NextResponse.json({ error: "This invitation has already been used." }, { status: 410 });
    }
    if (inv.revoked_at) {
      await conn.rollback();
      return NextResponse.json({ error: "This invitation has been revoked." }, { status: 410 });
    }
    if (new Date(String(inv.expires_at)).getTime() < Date.now()) {
      await conn.rollback();
      return NextResponse.json({ error: "This invitation has expired." }, { status: 410 });
    }

    const email = String(inv.email).toLowerCase();
    const [existingUsers] = await conn.execute<RowDataPacket[]>(
      "SELECT id FROM `user` WHERE email = ? LIMIT 1",
      [email]
    );
    if (existingUsers.length > 0) {
      await conn.rollback();
      return NextResponse.json({ error: "An account already exists for this email." }, { status: 409 });
    }

    // Create client org automatically if inviting a client without an existing clientId
    let clientId: number | null = inv.client_id ? Number(inv.client_id) : null;
    if (inv.role === "client" && clientId) {
      const [linked] = await conn.execute<RowDataPacket[]>(
        "SELECT id FROM clients WHERE id = ? AND status = 'active' AND LOWER(email) = ? FOR UPDATE",
        [clientId, email]
      );
      if (!linked.length) {
        await conn.rollback();
        return NextResponse.json({error:"Client details changed. Request a fresh invitation."},{status:409});
      }
    }
    if (inv.role === "client" && !clientId) {
      const [cIns] = await conn.execute(
        `INSERT INTO clients (company_name, contact_name, email, phone, status)
         VALUES (?, ?, ?, ?, 'active')`,
        [String(inv.company_name || inv.name), String(inv.name), email, inv.phone || null]
      );
      clientId = (cIns as { insertId: number }).insertId;
    }

    const userId = crypto.randomUUID();
    const hashed = await hashPassword(parsed.data.password);

    await conn.execute(
      `INSERT INTO \`user\`
       (id, display_ref, name, email, emailVerified, role, phone, designation, department, reporting_manager_id, clientId, isActive, invitedAt, activatedAt)
       VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, 1, ?, NOW())`,
      [
        userId,
        generateDisplayRef("USR"),
        String(inv.name),
        email,
        String(inv.role),
        inv.phone || null,
        inv.designation || null,
        inv.department || null,
        inv.reporting_manager_id || null,
        clientId,
        inv.created_at,
      ]
    );

    await conn.execute(
      `INSERT INTO account (id, accountId, providerId, userId, password)
       VALUES (?, ?, 'credential', ?, ?)`,
      [crypto.randomUUID(), userId, userId, hashed]
    );

    // Link manager team membership
    if (inv.reporting_manager_id && inv.role === "employee") {
      await conn.execute(
        "INSERT IGNORE INTO manager_team_members (manager_id, member_id, assigned_by) VALUES (?, ?, ?)",
        [String(inv.reporting_manager_id), userId, inv.invited_by || null]
      );
    }

    // Link assigned projects
    let projectIds: number[] = [];
    if (inv.project_ids_json) {
      try {
        projectIds = JSON.parse(String(inv.project_ids_json));
      } catch {
        projectIds = [];
      }
    }
    const memberRole =
      inv.role === "project_manager" ? "manager" : inv.role === "client" ? "client" : "employee";
    for (const pid of projectIds) {
      if (Number.isInteger(pid) && pid > 0) {
        await conn.execute(
          "INSERT IGNORE INTO project_members (project_id, user_id, member_role, assigned_by) VALUES (?, ?, ?, ?)",
          [pid, userId, memberRole, inv.invited_by || null]
        );
      }
    }

    await conn.execute("UPDATE invitations SET accepted_at = NOW() WHERE id = ?", [inv.id]);

    if (inv.invited_by) {
      await conn.execute(
        `INSERT INTO notifications (user_id, title, body, link_url, type)
         VALUES (?, ?, ?, '/dashboard?module=users', 'invitation')`,
        [
          String(inv.invited_by),
          `Invitation accepted: ${inv.name}`,
          `${inv.name} (${email}) activated their ${String(inv.role).replace("_", " ")} account.`,
        ]
      );
    }

    await conn.execute(
      `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
       VALUES (?, ?, 'account.activated', 'user', ?, ?)`,
      [userId, String(inv.role), userId, JSON.stringify({ invitationId: inv.id })]
    );

    await conn.commit();
    return NextResponse.json({ ok: true, email, role: inv.role });
  } catch (err) {
    await conn.rollback().catch(() => {});
    console.error("[portal/activate]", err instanceof Error ? err.message : "DB_ERROR");
    return NextResponse.json({ error: "Unable to activate account right now." }, { status: 500 });
  } finally {
    conn.release();
  }
}
