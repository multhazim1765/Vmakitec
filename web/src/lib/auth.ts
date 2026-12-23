import { betterAuth } from "better-auth";
import { getPool } from "./db";

const isProd = process.env.NODE_ENV === "production";
const isBuild = process.env.NEXT_PHASE === "phase-production-build";
const secret = process.env.BETTER_AUTH_SECRET;

if (isProd && !isBuild && (!secret || secret.length < 32)) {
  throw new Error("BETTER_AUTH_SECRET must be set to at least 32 characters in production.");
}

export const auth = betterAuth({
  database: getPool(),
  secret: secret || "dev-only-secret-change-in-production-32chars",
  baseURL:
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000",
  emailAndPassword: {
    enabled: true,
    disableSignUp: true, // Unrestricted public registration is disabled
    requireEmailVerification: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
    cookieCache: {
      enabled: false, // Strictly database-backed sessions
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "client",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
      },
      title: {
        type: "string",
        required: false,
      },
      clientId: {
        type: "number",
        required: false,
        input: false,
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
    },
  },
});

export type SessionUser = typeof auth.$Infer.Session.user & {
  role?: "owner" | "project_manager" | "employee" | "client";
  clientId?: number | null;
  title?: string | null;
  isActive?: boolean | number;
};
