import crypto from "node:crypto";
import type { Pool, PoolConnection, RowDataPacket } from "mysql2/promise";
import { sendEmail, type EmailPayload } from "./mailer";

export type MailMessageType = "staff_alert" | "customer_receipt";
export type MailJobStatus = "pending" | "processing" | "simulated" | "smtp_accepted" | "failed" | "unknown";

/**
 * Simple MySQL-backed rate limiter (fails open only if rate_limits table is missing
 * so a transient schema lag never drops a legitimate lead silently).
 */
export async function checkRateLimit(
  pool: Pool,
  bucketKey: string,
  maxHits: number,
  windowMinutes: number
): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const hashedKey = crypto.createHash("sha256").update(bucketKey).digest("hex").slice(0, 64);
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT hit_count, TIMESTAMPDIFF(SECOND, window_start, NOW()) AS elapsed
       FROM rate_limits
       WHERE bucket_key = ?
       LIMIT 1`,
      [hashedKey]
    );

    const windowSeconds = windowMinutes * 60;
    if (!rows.length || Number(rows[0].elapsed) >= windowSeconds) {
      await pool.execute(
        `INSERT INTO rate_limits (bucket_key, hit_count, window_start)
         VALUES (?, 1, NOW())
         ON DUPLICATE KEY UPDATE hit_count = 1, window_start = NOW()`,
        [hashedKey]
      );
      return { allowed: true };
    }

    const currentHits = Number(rows[0].hit_count);
    const elapsed = Number(rows[0].elapsed);
    if (currentHits >= maxHits) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, windowSeconds - elapsed),
      };
    }

    await pool.execute(
      `UPDATE rate_limits SET hit_count = hit_count + 1 WHERE bucket_key = ?`,
      [hashedKey]
    );
    return { allowed: true };
  } catch (err) {
    console.warn("[rate-limit] Skipped (table unavailable?):", err instanceof Error ? err.message : err);
    return { allowed: true };
  }
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim().slice(0, 64);
  }
  return request.headers.get("x-real-ip")?.trim().slice(0, 64) || "unknown";
}

export async function insertMailJobs(
  conn: PoolConnection,
  leadId: number,
  staffTo: string,
  customerTo: string
): Promise<{ staffJobId: number; customerJobId: number }> {
  const [staffRes] = await conn.execute(
    `INSERT INTO outbound_mail_jobs (lead_id, message_type, recipient, status, attempt_count)
     VALUES (?, 'staff_alert', ?, 'pending', 0)`,
    [leadId, staffTo]
  );
  const [customerRes] = await conn.execute(
    `INSERT INTO outbound_mail_jobs (lead_id, message_type, recipient, status, attempt_count)
     VALUES (?, 'customer_receipt', ?, 'pending', 0)`,
    [leadId, customerTo]
  );
  return {
    staffJobId: (staffRes as { insertId: number }).insertId,
    customerJobId: (customerRes as { insertId: number }).insertId,
  };
}

/**
 * Atomically claims a single mail job (only from pending or failed), sends it,
 * and records the final status without risking duplicate sends on concurrent retries.
 */
export async function claimAndDispatchJob(
  pool: Pool,
  jobId: number,
  payload: EmailPayload
): Promise<MailJobStatus> {
  const [claim] = await pool.execute(
    `UPDATE outbound_mail_jobs
     SET status = 'processing',
         attempt_count = attempt_count + 1,
         last_attempt_at = NOW(),
         last_error_code = NULL
     WHERE id = ? AND status IN ('pending', 'failed')`,
    [jobId]
  );

  const affected = (claim as { affectedRows?: number }).affectedRows ?? 0;
  if (affected === 0) {
    // Another worker already claimed it, or it was already accepted/simulated/unknown
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT status FROM outbound_mail_jobs WHERE id = ? LIMIT 1`,
      [jobId]
    );
    return (rows[0]?.status as MailJobStatus) || "unknown";
  }

  const result = await sendEmail(payload);

  if (result.status === "smtp_accepted" || result.status === "simulated") {
    await pool.execute(
      `UPDATE outbound_mail_jobs
       SET status = ?,
           provider_message_id = ?,
           accepted_at = NOW(),
           last_error_code = NULL
       WHERE id = ?`,
      [result.status, result.messageId || null, jobId]
    );
    return result.status;
  }

  await pool.execute(
    `UPDATE outbound_mail_jobs
     SET status = ?,
         last_error_code = ?
     WHERE id = ?`,
    [result.status, result.errorCode || "SMTP_SEND_FAILED", jobId]
  );
  return result.status;
}

export async function dispatchLeadEmails(
  pool: Pool,
  jobs: { staffJobId: number; customerJobId: number },
  emails: { staff: EmailPayload; customer: EmailPayload }
): Promise<{ staff: MailJobStatus; customer: MailJobStatus }> {
  const [staff, customer] = await Promise.all([
    claimAndDispatchJob(pool, jobs.staffJobId, emails.staff).catch((err) => {
      console.error("[mail-dispatch] Staff alert dispatch error:", err);
      return "failed" as MailJobStatus;
    }),
    claimAndDispatchJob(pool, jobs.customerJobId, emails.customer).catch((err) => {
      console.error("[mail-dispatch] Customer receipt dispatch error:", err);
      return "failed" as MailJobStatus;
    }),
  ]);
  return { staff, customer };
}
