import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import type { SessionUser } from "./auth";
import { getPool, isDatabaseConfigured } from "./db";
import { hasRole, type Role } from "./validation";

export async function getServerSessionUser(): Promise<SessionUser | null> {
  try {
    // A preview without a test DB must not initialize Better Auth or use a fallback account.
    if (process.env.VERCEL_ENV === "preview" && !isDatabaseConfigured()) return null;
    const { auth } = await import("./auth");
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const user = (session?.user as SessionUser) || null;
    if (!user) return null;

    // Re-check live database isActive and role so deactivated accounts lose access immediately
    const [rows] = await getPool().execute<RowDataPacket[]>(
      "SELECT role, isActive, clientId, title FROM `user` WHERE id = ? AND archived_at IS NULL LIMIT 1",
      [user.id]
    );
    if (!rows.length) return null;
    if (Number(rows[0].isActive) === 0 || rows[0].isActive === false) return null;

    return {
      ...user,
      role: (rows[0].role as Role) || "client",
      clientId: rows[0].clientId ?? null,
      title: rows[0].title ?? null,
      isActive: true,
    };
  } catch {
    return null;
  }
}

export async function requireApiRole(allowed: Role[]) {
  const user = await getServerSessionUser();
  if (!user) {
    return {
      user: null,
      response: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }
  if (!hasRole(user.role, allowed)) {
    return {
      user: null,
      response: NextResponse.json({ error: "Insufficient permissions." }, { status: 403 }),
    };
  }
  return { user, response: null };
}
