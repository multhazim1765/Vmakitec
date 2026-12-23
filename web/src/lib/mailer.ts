import nodemailer from "nodemailer";
import { formatInr, type ServerBookingCalculation } from "./pricing";

export interface EmailPayload {
  to: string;
  contactKind?: "staff" | "receipt" | "invitation";
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}

export interface SendResult {
  status: "simulated" | "smtp_accepted" | "failed" | "unknown";
  messageId?: string;
  errorCode?: string;
}

const SAFE_EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function sanitizeHeader(value: string): string {
  return String(value).replace(/[\r\n]+/g, " ").trim().slice(0, 240);
}

function getTrustedBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL || process.env.BETTER_AUTH_URL || "https://www.vmakitec.tech";
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.origin;
    }
  } catch {
    // fallback below
  }
  return "https://www.vmakitec.tech";
}

function getVerifiedSender(): string {
  return process.env.SMTP_FROM || "VMAKITEC <hello@vmakitec.tech>";
}

export function getAdminEmail(): string {
  const addr = process.env.ADMIN_NOTIFICATION_EMAIL || "vmakitec@gmail.com";
  return SAFE_EMAIL_RE.test(addr) ? addr : "vmakitec@gmail.com";
}

/**
 * Sends a single email via Nodemailer + Resend SMTP (STARTTLS on port 587).
 * - Contact mail has its own production switch. Other flows use MAIL_DRY_RUN.
 * - Never falls back to Gmail sending when credentials are missing.
 * - Fixed verified sender only; visitor input is NEVER placed in From.
 */
export async function sendEmail(payload: EmailPayload): Promise<SendResult> {
  const dryRun =
    payload.contactKind === "invitation"
      ? process.env.INVITATION_MAIL_DRY_RUN !== "false" ||
        Boolean(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production")
      : payload.contactKind
        ? process.env.CONTACT_MAIL_DRY_RUN !== "false" ||
          Boolean(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production")
        : process.env.MAIL_DRY_RUN !== "false";

  if (dryRun) {
    return { status: "simulated", messageId: `sim_${Date.now()}` };
  }

  const host = process.env.SMTP_HOST || "";
  const user = process.env.SMTP_USER || "";
  const pass = process.env.SMTP_PASSWORD || "";
  // Contact routing is server-only. Booking and invitation emails use their existing sender.
  const from = payload.contactKind ? "VMAKITEC <noreply@vmakitec.tech>" : getVerifiedSender();
  const cc = payload.contactKind === "staff"
    ? [...new Set((process.env.CONTACT_TEAM_CC || "").split(",").map(v => v.trim().toLowerCase())
        .filter(v => v && v !== payload.to.toLowerCase()))]
    : [];
  if (payload.contactKind === "staff" &&
      (cc.length !== 2 || cc.some(v => !/^[a-z0-9._%+-]+@gmail\.com$/.test(v)))) {
    console.error("[mailer:config-error] Check CONTACT_TEAM_CC");
    return { status: "failed", errorCode: "CONTACT_CC_CONFIG" };
  }

  if (!host || !user || !pass) {
    console.error("[mailer:config-error] Missing SMTP_HOST, SMTP_USER, or SMTP_PASSWORD in live mode.");
    return { status: "failed", errorCode: "SMTP_CONFIG_MISSING" };
  }

  // Never permit accidental Gmail SMTP fallback when sending through Resend
  if (from.toLowerCase().includes("@gmail.com") && host.toLowerCase().includes("resend.com")) {
    console.error("[mailer:config-error] Cannot send from a @gmail.com address via Resend SMTP.");
    return { status: "failed", errorCode: "UNVERIFIED_GMAIL_SENDER" };
  }

  if (!SAFE_EMAIL_RE.test(payload.to)) {
    return { status: "failed", errorCode: "INVALID_RECIPIENT" };
  }

  const port = Number(process.env.SMTP_PORT || "587");
  const secure = process.env.SMTP_SECURE === "true";

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: !secure, // Enforce STARTTLS on port 587
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
    auth: { user, pass },
  });

  try {
    const info = await transporter.sendMail({
      from,
      to: payload.to,
      ...(cc.length ? { cc } : {}),
      replyTo: payload.replyTo && SAFE_EMAIL_RE.test(payload.replyTo) ? payload.replyTo : undefined,
      subject: sanitizeHeader(payload.subject),
      text: payload.text,
      html: payload.html,
    });
    if (info.rejected?.length) {
      // Do not automatically retry the whole envelope after partial acceptance.
      return { status: "unknown", messageId: info.messageId, errorCode: "SMTP_PARTIAL" };
    }
    return { status: "smtp_accepted", messageId: info.messageId };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "UNKNOWN_SMTP_ERROR";
    const isTimeout = /timeout|ETIMEDOUT|ESOCKETTIMEDOUT/i.test(msg);
    const code = isTimeout ? "SMTP_TIMEOUT_UNKNOWN" : "SMTP_SEND_FAILED";
    console.error("[mailer:error]", { code });
    return { status: isTimeout ? "unknown" : "failed", errorCode: code };
  }
}

function wrapBrandedHtml(eyebrow: string, heading: string, bodyHtml: string, footerNote: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background-color:#F8F8F3;color:#111411;font-family:Manrope,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F8F8F3;padding:28px 16px;">
    <tr>
      <td align="center">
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
              <h1 style="margin:0 0 20px 0;font-size:24px;line-height:1.2;font-weight:600;color:#111411;">${escapeHtml(heading)}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#EFF3E9;border-top:1px solid #D9DDD5;padding:18px 28px;font-size:12px;line-height:1.5;color:#555D55;">
              ${footerNote}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function row(label: string, value: string): string {
  return `<tr>
    <td style="padding:9px 0;border-top:1px solid #D9DDD5;font-family:monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#555D55;width:150px;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:9px 0;border-top:1px solid #D9DDD5;font-size:14px;color:#111411;vertical-align:top;">${escapeHtml(value)}</td>
  </tr>`;
}

export interface EnquiryEmailData {
  reference: string;
  name: string;
  email: string;
  phone: string;
  companyName?: string | null;
  service: string;
  budget?: string | null;
  description: string;
}

export function buildEnquiryEmails(data: EnquiryEmailData): {
  staff: EmailPayload;
  customer: EmailPayload;
} {
  const adminEmail = "vmakitec@gmail.com";
  const baseUrl = getTrustedBaseUrl();
  const ref = data.reference;
  const first = data.name.trim().split(/\s+/)[0];
  const firstName = /^[\p{L}\p{M}'-]{1,40}$/u.test(first) ? first : "there";
  const fields: [string, string][] = [
    ["Reference", ref],
    ["Full name", data.name],
    ["Email address", data.email],
    ["Phone number", data.phone],
    ["Company name", data.companyName || "Not supplied"],
    ["Required service", data.service],
    ["Estimated budget", data.budget || "Not supplied"],
  ];
  const link = baseUrl + "/dashboard?module=leads&ref=" + encodeURIComponent(ref);
  const staffText = [
    "VMAKITEC | Website contact form",
    ...fields.map(([label, value]) => label + ": " + value),
    "", "Project description", data.description, "", "View enquiry: " + link,
    "Reply to this message to contact the visitor."
  ].join("\n");
  const staffHtml = wrapBrandedHtml(
    "Website contact form · " + ref, "New project enquiry",
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;overflow-wrap:anywhere;">
      ${fields.map(([label, value]) => row(label, value)).join("")}
    </table>
    <p style="margin:20px 0 6px;font:11px monospace;color:#28543A;">PROJECT DESCRIPTION</p>
    <div style="font-size:15px;line-height:1.6;overflow-wrap:anywhere;">${escapeHtml(data.description).replace(/\r?\n/g, "<br>")}</div>
    <p style="margin:24px 0 6px;"><a href="${escapeHtml(link)}" style="display:inline-block;background-color:#B7F34A;color:#0B0D0C;padding:12px 20px;border-radius:6px;font-size:14px;text-decoration:none;">View enquiry ↗</a></p>`,
    "Reply to this message to contact the visitor."
  );

  const nextStep = "Our team will review your requirements and contact you about the next steps.";
  const footer = "This is an automated acknowledgement. For follow-up, email vmakitec@gmail.com and include your reference.";
  const customerHtml = wrapBrandedHtml(
    "Enquiry received · " + ref, "Thanks, " + firstName + ".",
    `<p style="font-size:15px;line-height:1.6;">We've received your project enquiry. ${nextStep}</p>
     <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
       ${row("Reference", ref)}${row("Service", data.service)}${row("Status", "Received")}
     </table>`, footer
  );
  const customerText = [
    "Hi " + firstName + ",", "", "We've received your project enquiry.",
    "Reference: " + ref, "Service: " + data.service, "", nextStep, "", footer,
    "", "VMAKITEC · WE MAKE IT EASY"
  ].join("\n");
  return {
    staff: { contactKind: "staff", to: adminEmail, replyTo: data.email,
      subject: "[" + ref + "] Website enquiry — " + data.service, text: staffText, html: staffHtml },
    customer: { contactKind: "receipt", to: data.email,
      subject: "VMAKITEC received your enquiry · " + ref, text: customerText, html: customerHtml }
  };
}

export interface BookingEmailData extends EnquiryEmailData {
  calculation: ServerBookingCalculation;
  deadline?: string | null;
  preferredConsultationAt?: string | null;
}

export function buildBookingEmails(data: BookingEmailData): {
  staff: EmailPayload;
  customer: EmailPayload;
} {
  const adminEmail = getAdminEmail();
  const baseUrl = getTrustedBaseUrl();
  const firstName = data.name.trim().split(/\s+/)[0] || data.name;
  const c = data.calculation;
  const estimateLabel = c.isCustom
    ? "Quote after review"
    : `From ${formatInr(c.estimatedTotal!)} ${c.billingPeriod}`;

  const breakdownLines = c.isCustom
    ? [`Plan: Custom quote${c.alsoInclude.length ? ` (also include: ${c.alsoInclude.join(", ")})` : ""}`]
    : [
        `Plan: ${c.tierLabel} (${c.scopeSummary}) — ${formatInr(c.baseAmount!)}`,
        c.quantity > 0 ? `${c.service.unit[0]} × ${c.quantity} — ${formatInr(c.unitsAmount)}` : null,
        ...c.extraItems.map((e) => `${e.label} — ${formatInr(e.amount)}`),
      ].filter((v): v is string => Boolean(v));

  // 3. Staff Alert (Booking Request)
  const staffSubject = `[${data.reference}] New booking request — ${c.service.title}`;
  const staffText = [
    `New booking request received (${data.reference})`,
    `Service: ${c.service.title}`,
    `Package: ${c.tierLabel}`,
    `Estimate: ${estimateLabel}`,
    ...breakdownLines,
    ``,
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone}`,
    data.companyName ? `Company: ${data.companyName}` : null,
    data.budget ? `Budget: ${data.budget}` : null,
    data.deadline ? `Preferred timing: ${data.deadline}` : null,
    data.preferredConsultationAt ? `Preferred call (Asia/Kolkata): ${data.preferredConsultationAt}` : null,
    ``,
    `Project Brief:`,
    data.description,
    ``,
    `Review in dashboard: ${baseUrl}/dashboard?module=leads&ref=${encodeURIComponent(data.reference)}`,
  ].filter(Boolean).join("\n");

  const staffHtml = wrapBrandedHtml(
    `BOOKING REQUEST · ${data.reference}`,
    `${c.service.title} — ${c.tierLabel}`,
    `<div style="margin:0 0 18px 0;padding:14px 16px;background-color:#EFF3E9;border-left:3px solid #B7F34A;border-radius:4px;">
      <p style="margin:0;font-family:monospace;font-size:10px;text-transform:uppercase;color:#28543A;">Indicative Estimate</p>
      <p style="margin:4px 0 0 0;font-size:20px;font-weight:700;color:#111411;">${escapeHtml(estimateLabel)}</p>
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      ${row("Reference", data.reference)}
      ${row("Name", data.name)}
      ${row("Email", data.email)}
      ${row("Phone", data.phone)}
      ${data.companyName ? row("Company", data.companyName) : ""}
      ${data.budget ? row("Budget", data.budget) : ""}
      ${data.deadline ? row("Timing", data.deadline) : ""}
      ${data.preferredConsultationAt ? row("Preferred Call", `${data.preferredConsultationAt} (IST)`) : ""}
    </table>
    <p style="margin:18px 0 6px 0;font-family:monospace;font-size:11px;text-transform:uppercase;color:#555D55;">Itemized Selection</p>
    <ul style="margin:0 0 18px 0;padding-left:18px;font-size:14px;line-height:1.6;color:#111411;">
      ${breakdownLines.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}
    </ul>
    <p style="margin:0 0 6px 0;font-family:monospace;font-size:11px;text-transform:uppercase;color:#555D55;">Project Brief</p>
    <p style="margin:0 0 22px 0;font-size:14px;line-height:1.6;color:#111411;white-space:pre-wrap;">${escapeHtml(data.description)}</p>
    <a href="${escapeHtml(`${baseUrl}/dashboard?module=leads&ref=${encodeURIComponent(data.reference)}`)}" style="display:inline-block;background-color:#B7F34A;color:#0B0D0C;text-decoration:none;font-size:13px;font-weight:700;padding:12px 20px;border-radius:6px;">Review Booking in Dashboard ↗</a>`,
    `Manual confirmation required. Reply to this email to contact ${escapeHtml(data.name)} directly.`
  );

  // 4. Customer Receipt (Booking Request) — no arbitrary visitor text or internal links
  const customerSubject = `VMAKITEC received your booking request • ${data.reference}`;
  const customerText = [
    `Hi ${firstName},`,
    ``,
    `We have received your booking request.`,
    `Reference: ${data.reference}`,
    `Service: ${c.service.title}`,
    `Package: ${c.tierLabel}`,
    `Estimate: ${estimateLabel}`,
    `Status: Pending review`,
    ``,
    `Estimate only. No payment has been taken. We will confirm availability and final scope separately.`,
    `Reply to this email if you would like to share additional details.`,
    ``,
    `— VMAKITEC · WE MAKE IT EASY`,
  ].join("\n");

  const customerHtml = wrapBrandedHtml(
    `BOOKING RECEIPT · ${data.reference}`,
    `Booking request received, ${firstName}.`,
    `<p style="margin:0 0 18px 0;font-size:15px;line-height:1.6;color:#555D55;">Estimate only. No payment is taken. Our team will review your request and confirm availability separately.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      ${row("Reference", data.reference)}
      ${row("Service", c.service.title)}
      ${row("Package", c.tierLabel)}
      ${row("Estimate", estimateLabel)}
      ${row("Status", "Pending review")}
    </table>
    <p style="margin:18px 0 0 0;font-size:13px;line-height:1.6;color:#555D55;">Selected options: ${escapeHtml(breakdownLines.join(" · "))}</p>`,
    `VMAKITEC Services and Tech Solutions · Chennai, India. Reply to this email with any additional details.`
  );

  return {
    staff: { to: adminEmail, replyTo: data.email, subject: staffSubject, text: staffText, html: staffHtml },
    customer: { to: data.email, replyTo: adminEmail, subject: customerSubject, text: customerText, html: customerHtml },
  };
}
