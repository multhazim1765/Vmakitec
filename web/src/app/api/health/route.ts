import { NextResponse } from "next/server";
import { checkDbHealth, getPool } from "@/lib/db";
import { logSubmissionError } from "@/lib/submission-error";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await checkDbHealth();
  let ready = false;
  if (db.ok) {
    try {
      // Resolve the form's dependencies without reading any visitor records.
      await getPool().query(
        "SELECT l.public_ref, l.request_type, l.submission_hash, r.hit_count, r.window_start, " +
        "m.message_type, m.status, u.isActive, n.user_id, a.entity_id " +
        "FROM leads l CROSS JOIN rate_limits r CROSS JOIN outbound_mail_jobs m " +
        "CROSS JOIN `user` u CROSS JOIN notifications n CROSS JOIN activity_logs a LIMIT 0"
      );
      ready = true;
    } catch (err) {
      logSubmissionError("health.enquiries", err);
    }
  }
  return NextResponse.json(
    {
      status: ready ? "ok" : "degraded",
      service: "vmakitec-3",
      database: db.ok ? "connected" : "unavailable",
      enquiries: ready ? "ready" : "unavailable",
      timestamp: new Date().toISOString(),
    },
    { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } }
  );
}
