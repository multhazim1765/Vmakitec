import { NextResponse } from "next/server";

// Driver messages may contain SQL, addresses, or credentials. Keep them out of logs.
export function logSubmissionError(stage: string, err: unknown) {
  const raw = err && typeof err === "object" && "code" in err ? err.code : null;
  const code = typeof raw === "string" && /^[A-Z0-9_]{2,64}$/.test(raw) ? raw : "UNKNOWN";
  console.error("[submission]", { stage, code });
}

export function unavailable(stage: string, err: unknown) {
  logSubmissionError(stage, err);
  return NextResponse.json(
    { code: "SERVICE_UNAVAILABLE", error: "We couldn't confirm your request. Please contact us directly or try again later." },
    { status: 503 }
  );
}
