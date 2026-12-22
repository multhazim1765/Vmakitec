import nodemailer from "nodemailer";

export interface EmailPayload {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * Transactional email dispatcher using Nodemailer + SMTP.
 * In development / testing (MAIL_DRY_RUN=true or missing SMTP_HOST),
 * messages are logged safely without sending real emails.
 */
export async function sendEmail(payload: EmailPayload): Promise<{ delivered: boolean; dryRun: boolean }> {
  const dryRun = process.env.MAIL_DRY_RUN !== "false" || !process.env.SMTP_HOST;

  if (dryRun) {
    console.info("[mailer:dry-run]", {
      to: payload.to,
      subject: payload.subject,
    });
    return { delivered: true, dryRun: true };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || "587"),
    secure: process.env.SMTP_SECURE === "true",
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASSWORD
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
        : undefined,
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || "VMAKITEC <vmakitec@gmail.com>",
    to: payload.to,
    subject: payload.subject,
    text: payload.text,
    html: payload.html,
  });

  return { delivered: true, dryRun: false };
}

export function buildEnquiryEmail(lead: {
  name: string;
  email: string;
  phone: string;
  companyName?: string | null;
  service: string;
  budget?: string | null;
  description: string;
}): EmailPayload {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || "vmakitec@gmail.com";
  const subject = `New Project Enquiry: ${lead.service} — ${lead.name}`;
  const text = [
    `New enquiry submitted on VMAKITEC 3.0`,
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone}`,
    lead.companyName ? `Company: ${lead.companyName}` : null,
    `Service: ${lead.service}`,
    lead.budget ? `Estimated Budget: ${lead.budget}` : null,
    ``,
    `Description:`,
    lead.description,
  ]
    .filter(Boolean)
    .join("\n");

  const escape = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const html = `
    <div style="font-family: Arial, sans-serif; color: #171815; background: #F8F7F2; padding: 24px;">
      <div style="max-width: 600px; margin: 0 auto; background: #FFFFFF; border: 1px solid #D4D3CD; padding: 24px;">
        <p style="font-family: monospace; font-size: 11px; text-transform: uppercase; color: #62635E; letter-spacing: 0.08em;">VMAKITEC / New Enquiry</p>
        <h1 style="font-size: 22px; margin: 8px 0 20px;">${escape(lead.service)}</h1>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px 0; border-top: 1px solid #D4D3CD; color: #62635E; width: 140px;">Name</td><td style="padding: 8px 0; border-top: 1px solid #D4D3CD;">${escape(lead.name)}</td></tr>
          <tr><td style="padding: 8px 0; border-top: 1px solid #D4D3CD; color: #62635E;">Email</td><td style="padding: 8px 0; border-top: 1px solid #D4D3CD;">${escape(lead.email)}</td></tr>
          <tr><td style="padding: 8px 0; border-top: 1px solid #D4D3CD; color: #62635E;">Phone</td><td style="padding: 8px 0; border-top: 1px solid #D4D3CD;">${escape(lead.phone)}</td></tr>
          ${lead.companyName ? `<tr><td style="padding: 8px 0; border-top: 1px solid #D4D3CD; color: #62635E;">Company</td><td style="padding: 8px 0; border-top: 1px solid #D4D3CD;">${escape(lead.companyName)}</td></tr>` : ""}
          ${lead.budget ? `<tr><td style="padding: 8px 0; border-top: 1px solid #D4D3CD; color: #62635E;">Budget</td><td style="padding: 8px 0; border-top: 1px solid #D4D3CD;">${escape(lead.budget)}</td></tr>` : ""}
        </table>
        <p style="margin-top: 20px; font-size: 12px; text-transform: uppercase; color: #62635E; font-family: monospace;">Project Description</p>
        <p style="font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escape(lead.description)}</p>
      </div>
    </div>
  `;

  return { to: adminEmail, subject, text, html };
}
