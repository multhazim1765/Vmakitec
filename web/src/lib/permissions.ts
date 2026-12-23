import crypto from "node:crypto";
import type { Role } from "./validation";

export const PRIMARY_OWNER_EMAIL = "vmakitec@gmail.com";

export function isPrimaryOwnerEmail(email: string | null | undefined): boolean {
  return (email || "").trim().toLowerCase() === PRIMARY_OWNER_EMAIL;
}

export function canInviteRole(actorRole: Role | undefined, targetRole: Role): boolean {
  if (actorRole === "owner") {
    return ["owner", "project_manager", "employee", "client"].includes(targetRole);
  }
  if (actorRole === "project_manager") {
    return ["employee", "client"].includes(targetRole);
  }
  return false;
}

export function canManageWebsite(actorRole: Role | undefined): boolean {
  return actorRole === "owner" || actorRole === "project_manager";
}

export function canManageSecurity(actorRole: Role | undefined): boolean {
  return actorRole === "owner";
}

export function generateOneTimeToken(): { raw: string; digest: string } {
  const raw = crypto.randomBytes(32).toString("base64url");
  const digest = hashToken(raw);
  return { raw, digest };
}

export function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export function generateDisplayRef(prefix: "USR" | "PRJ" | "REV" | "INV"): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.randomBytes(6);
  let code = "";
  for (let i = 0; i < 6; i++) code += alphabet[bytes[i] % alphabet.length];
  return `VMK-${prefix}-${code}`;
}

export function sanitizeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const ROLE_LABELS: Record<Role, string> = {
  owner: "Owner",
  project_manager: "Project Manager",
  employee: "Employee",
  client: "Client",
};
