import { toNextJsHandler } from "better-auth/next-js";
import { isDatabaseConfigured } from "@/lib/db";

async function handle(request: Request) {
  if (process.env.VERCEL_ENV === "preview" &&
      (!isDatabaseConfigured() || (process.env.BETTER_AUTH_SECRET?.length ?? 0) < 32)) {
    return Response.json({ message: "Sign-in is unavailable in this preview." }, { status: 503 });
  }
  const { auth } = await import("@/lib/auth");
  const routes = toNextJsHandler(auth);
  return request.method === "GET" ? routes.GET(request) : routes.POST(request);
}

export { handle as GET, handle as POST };
