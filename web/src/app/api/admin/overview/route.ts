import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { requireApiRole } from "@/lib/auth-guard";
import { getPool } from "@/lib/db";

export async function GET(request: Request) {
  const { response } = await requireApiRole(["owner", "project_manager"]);
  if (response) return response;

  const { searchParams } = new URL(request.url);
  const range = searchParams.get("range") || "30d";
  const whereDate =
    range === "today"
      ? "DATE(created_at) = CURDATE()"
      : range === "7d"
        ? "created_at >= (NOW() - INTERVAL 7 DAY)"
        : range === "month"
          ? "YEAR(created_at) = YEAR(CURDATE()) AND MONTH(created_at) = MONTH(CURDATE())"
          : "created_at >= (NOW() - INTERVAL 30 DAY)";

  const pool = getPool();

  const [
    [totals],
    [serviceCounts],
    [topServices],
    [statusBreakdown],
    [recentLeads],
    [recentBookings],
    [recentActivity],
  ] = await Promise.all([
    pool.query<RowDataPacket[]>(`
      SELECT
        COUNT(*) AS totalEnquiries,
        SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS newLeads,
        SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) AS todaysEnquiries,
        SUM(CASE WHEN request_type = 'booking' AND booking_status = 'pending_review' THEN 1 ELSE 0 END) AS pendingBookings,
        SUM(CASE WHEN status = 'qualified' THEN 1 ELSE 0 END) AS qualifiedLeads,
        SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END) AS convertedLeads
      FROM leads
      WHERE ${whereDate}
    `),
    pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS publishedServices FROM services WHERE status = 'published' AND is_published = 1"
    ),
    pool.query<RowDataPacket[]>(`
      SELECT service, COUNT(*) AS cnt
      FROM leads
      WHERE ${whereDate}
      GROUP BY service
      ORDER BY cnt DESC
      LIMIT 6
    `),
    pool.query<RowDataPacket[]>(`
      SELECT status, COUNT(*) AS cnt
      FROM leads
      WHERE ${whereDate}
      GROUP BY status
    `),
    pool.query<RowDataPacket[]>(`
      SELECT id, public_ref, request_type, name, email, service, status, booking_status, created_at
      FROM leads
      WHERE request_type = 'enquiry'
      ORDER BY created_at DESC
      LIMIT 6
    `),
    pool.query<RowDataPacket[]>(`
      SELECT id, public_ref, name, service, budget, booking_status, created_at
      FROM leads
      WHERE request_type = 'booking'
      ORDER BY created_at DESC
      LIMIT 6
    `),
    pool.query<RowDataPacket[]>(`
      SELECT id, actor_role, action, entity_type, entity_id, created_at
      FROM activity_logs
      ORDER BY created_at DESC
      LIMIT 8
    `),
  ]);

  const t = totals[0] || {};
  const totalEnquiries = Number(t.totalEnquiries || 0);
  const convertedLeads = Number(t.convertedLeads || 0);
  const conversionRate =
    totalEnquiries > 0 ? Math.round((convertedLeads / totalEnquiries) * 1000) / 10 : 0;

  return NextResponse.json({
    range,
    summary: {
      totalEnquiries,
      newLeads: Number(t.newLeads || 0),
      todaysEnquiries: Number(t.todaysEnquiries || 0),
      pendingBookings: Number(t.pendingBookings || 0),
      qualifiedLeads: Number(t.qualifiedLeads || 0),
      convertedLeads,
      publishedServices: Number(serviceCounts[0]?.publishedServices || 0),
      conversionRate,
    },
    topServices,
    statusBreakdown,
    recentLeads,
    recentBookings,
    recentActivity,
  });
}
