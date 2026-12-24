import { projectScope, clientScope } from "@/lib/project-scope";
import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth-guard";
import { isDatabaseConfigured, query } from "@/lib/db";

export async function GET() {
  const { user, response } = await requireApiRole(["owner", "project_manager", "employee", "client"]);
  if (response || !user) return response!;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "MySQL database is not configured." }, { status: 503 });
  }

  try {
    if (user.role === "client") {
      if (!user.clientId) {
        return NextResponse.json({
          role: user.role,
          metrics: { projects: 0, updates: 0, documents: 0 },
        });
      }
      const [proj] = await query<{ c: number }>(
        "SELECT COUNT(*) AS c FROM internal_projects WHERE client_id = ?",
        [user.clientId]
      );
      const [upd] = await query<{ c: number }>(
        `SELECT COUNT(*) AS c FROM daily_updates du
         INNER JOIN internal_projects ip ON ip.id = du.project_id
         WHERE ip.client_id = ? AND du.approval_status = 'approved' AND du.visible_to_client = 1`,
        [user.clientId]
      );
      const [docs] = await query<{ c: number }>(
        "SELECT COUNT(*) AS c FROM documents WHERE client_id = ? AND is_client_visible = 1",
        [user.clientId]
      );
      return NextResponse.json({
        role: user.role,
        metrics: {
          projects: Number(proj?.c || 0),
          updates: Number(upd?.c || 0),
          documents: Number(docs?.c || 0),
        },
      });
    }

    const scope = projectScope(user);
    const customer = clientScope(user);
    const [projects] = await query<{c:number}>(
      `SELECT COUNT(*) AS c FROM internal_projects p WHERE ${scope.sql}`, scope.args
    );
    const [tasks] = await query<{c:number}>(
      `SELECT COUNT(*) AS c FROM tasks t JOIN internal_projects p ON p.id=t.project_id
       WHERE ${scope.sql} ${user.role === "employee" ? "AND t.assigned_to = ?" : ""}`,
      user.role === "employee" ? [...scope.args, user.id] : scope.args
    );
    const [pendingUpdates] = await query<{c:number}>(
      `SELECT COUNT(*) AS c FROM daily_updates du JOIN internal_projects p ON p.id = du.project_id
       WHERE du.approval_status = 'pending' AND ${scope.sql}`, scope.args
    );
    if (user.role === "employee") {
      return NextResponse.json({role:user.role, metrics:{
        projects:Number(projects.c), tasks:Number(tasks.c), pendingUpdates:Number(pendingUpdates.c)
      }});
    }
    const [leads] = await query<{ c: number }>("SELECT COUNT(*) AS c FROM leads");
    const [clients] = await query<{c:number}>(
      `SELECT COUNT(*) AS c FROM clients c WHERE ${customer.sql}`, customer.args
    );
    const [pendingTestimonials] = await query<{ c: number }>(
      "SELECT COUNT(*) AS c FROM testimonials WHERE is_approved = 0"
    );

    return NextResponse.json({
      role: user.role,
      metrics: {
        leads: Number(leads?.c || 0),
        clients: Number(clients?.c || 0),
        projects: Number(projects?.c || 0),
        tasks: Number(tasks?.c || 0),
        pendingUpdates: Number(pendingUpdates?.c || 0),
        pendingTestimonials: Number(pendingTestimonials?.c || 0),
      },
    });
  } catch (err) {
    console.error("[dashboard/overview]", err);
    return NextResponse.json({ error: "Failed to query live metrics." }, { status: 500 });
  }
}
