import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth, type SessionUser } from "./auth";
import { hasRole, type Role } from "./validation";

export async function getServerSessionUser(): Promise<SessionUser | null> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    return (session?.user as SessionUser) || null;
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
