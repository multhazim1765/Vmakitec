import { NextResponse } from "next/server";
import { checkDbHealth } from "@/lib/db";

export async function GET() {
  const db = await checkDbHealth();
  return NextResponse.json(
    {
      status: db.ok ? "ok" : "degraded",
      service: "vmakitec-3",
      database: db.ok ? "connected" : db.error,
      timestamp: new Date().toISOString(),
    },
    { status: db.ok ? 200 : 200 }
  );
}
