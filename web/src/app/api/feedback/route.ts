import { NextResponse } from "next/server";
import { feedbackSchema } from "@/lib/validation";
import { isDatabaseConfigured, getPool } from "@/lib/db";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please complete all required fields.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const data = parsed.data;
  if (data.website) {
    return NextResponse.json({ ok: true });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Feedback storage requires an active MySQL connection." },
      { status: 503 }
    );
  }

  try {
    const pool = getPool();
    await pool.execute(
      `INSERT INTO testimonials (client_name, role, company_name, project_name, feedback, is_approved)
       VALUES (?, ?, ?, ?, ?, 0)`,
      [
        data.clientName,
        data.role || null,
        data.companyName || null,
        data.projectName || null,
        data.feedback,
      ]
    );
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("[feedback] Error:", err);
    return NextResponse.json({ error: "Unable to save feedback." }, { status: 500 });
  }
}
