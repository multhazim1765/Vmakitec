import { sendEmail, type SendResult } from "./mailer";
import { ROLE_LABELS } from "./permissions";
import type { Role } from "./validation";

function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL || process.env.BETTER_AUTH_URL || "https://www.vmakitec.tech";
  try {
    const u = new URL(raw);
    if (u.protocol === "https:" || u.protocol === "http:") return u.origin;
  } catch {
    // ignore
  }
  return "https://www.vmakitec.tech";
}

function wrapInviteHtml(eyebrow: string, heading: string, bodyHtml: string, footer: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#F8F8F3;color:#111411;font-family:Manrope,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F8F8F3;padding:28px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #D9DDD5;border-radius:8px;overflow:hidden;">
        <tr>
          <td style="background-color:#0B0D0C;padding:20px 28px;">
            <span style="font-size:16px;font-weight:700;letter-spacing:-0.02em;color:#F8F8F3;">VMAKITEC</span>
            <span style="display:inline-block;margin-left:10px;font-family:monospace;font-size:10px;letter-spacing:0.16em;color:#B7F34A;text-transform:uppercase;">WE MAKE IT EASY</span>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;">
            <p style="margin:0 0 8px 0;font-family:monospace;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#28543A;">${escapeHtml(eyebrow)}</p>
            <h1 style="margin:0 0 18px 0;font-size:24px;line-height:1.2;font-weight:600;color:#111411;">${escapeHtml(heading)}</h1>
            ${bodyHtml}
          </td>
        </tr>
        <tr>
          <td style="background-color:#EFF3E9;border-top:1px solid #D9DDD5;padding:18px 28px;font-size:12px;line-height:1.5;color:#555D55;">
            ${footer}
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export async function sendInvitationEmail(params: {
  recipientEmail: string;
  recipientName: string;
  role: Role;
  companyName?: string | null;
  welcomeMessage?: string | null;
  rawToken: string;
  expiresHours?: number;
}): Promise<SendResult> {
  const hours = params.expiresHours ?? 24;
  const roleLabel = ROLE_LABELS[params.role] || params.role;
  const activateUrl = `${getBaseUrl()}/activate-account?token=${encodeURIComponent(params.rawToken)}`;
  const org = params.companyName ? ` · ${params.companyName}` : "";

  const html = wrapInviteHtml(
    `PORTAL INVITATION · ${roleLabel.toUpperCase()}`,
    `You're invited to the VMAKITEC Portal`,
    `<p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#111411;">Hi ${escapeHtml(params.recipientName)},</p>
     <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#555D55;">You have been invited to join the VMAKITEC Portal as <strong style="color:#111411;">${escapeHtml(roleLabel)}</strong>${escapeHtml(org)}.</p>
     ${params.welcomeMessage ? `<div style="margin:0 0 18px 0;padding:12px 16px;background-color:#EFF3E9;border-left:3px solid #B7F34A;font-size:14px;line-height:1.55;color:#111411;">${escapeHtml(params.welcomeMessage)}</div>` : ""}
     <p style="margin:22px 0;">
       <a href="${escapeHtml(activateUrl)}" style="display:inline-block;background-color:#B7F34A;color:#0B0D0C;text-decoration:none;font-size:14px;font-weight:700;padding:13px 22px;border-radius:6px;">Activate Account &amp; Set Password ↗</a>
     </p>
     <p style="margin:14px 0 0 0;font-size:12px;line-height:1.5;color:#555D55;">This secure one-time invitation expires in <strong>${hours} hours</strong>. Opening the link will not consume it — it activates only after you set your password.</p>`,
    `No CC recipients are included on private invitations. If you weren't expecting this email, you can ignore it or contact <a href="mailto:vmakitec@gmail.com" style="color:#28543A;">vmakitec@gmail.com</a>.`
  );

  const text = [
    `Hi ${params.recipientName},`,
    ``,
    `You're invited to the VMAKITEC Portal as ${roleLabel}${org}.`,
    params.welcomeMessage ? `\nNote: ${params.welcomeMessage}\n` : "",
    `Activate your account and set your password (expires in ${hours} hours):`,
    activateUrl,
    ``,
    `— VMAKITEC · WE MAKE IT EASY`,
    `Support: vmakitec@gmail.com`,
  ]
    .filter(Boolean)
    .join("\n");

  // Explicit invitation kind: uses INVITATION_MAIL_DRY_RUN, From: noreply@vmakitec.tech, zero staff CC
  return sendEmail({
    contactKind: "invitation",
    to: params.recipientEmail,
    subject: "You're invited to the VMAKITEC Portal",
    text,
    html,
  });
}
