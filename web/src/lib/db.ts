import mysql from "mysql2/promise";
import fs from "node:fs";

declare global {
  // eslint-disable-next-line no-var
  var __vmakitecMysqlPool: mysql.Pool | undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DB_HOST && process.env.DB_NAME && process.env.DB_USER);
}

/**
 * Resolves TLS options for MySQL / MariaDB / TiDB Cloud Starter.
 * - Always verifies certificates (rejectUnauthorized: true) with TLSv1.2+.
 * - Automatically enables verified TLS for *.tidbcloud.com hosts even if DB_SSL is omitted.
 * - Keeps plain TCP for local XAMPP / MariaDB when DB_SSL is false or unset.
 */
export function buildSslConfig(): mysql.SslOptions | undefined {
  const host = (process.env.DB_HOST || "").toLowerCase();
  const isTidbCloud = host.endsWith(".tidbcloud.com") || host.includes(".tidbcloud.");
  const explicitTrue = process.env.DB_SSL === "true";
  const explicitFalse = process.env.DB_SSL === "false";

  const shouldUseSsl = isTidbCloud ? true : explicitTrue && !explicitFalse;
  if (!shouldUseSsl) return undefined;

  const caPath = process.env.DB_CA_PATH?.trim();
  if (caPath) {
    if (!fs.existsSync(caPath)) {
      throw new Error("DB_CA_PATH is set but the certificate file does not exist.");
    }
    return {
      ca: fs.readFileSync(caPath, "utf8"),
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    };
  }

  return {
    minVersion: "TLSv1.2",
    rejectUnauthorized: true,
  };
}

export function getPool(): mysql.Pool {
  if (!global.__vmakitecMysqlPool) {
    const isProduction = Boolean(process.env.VERCEL || process.env.NODE_ENV === "production");
    const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
    if (isProduction && !isBuildPhase && !isDatabaseConfigured()) {
      throw new Error("Database connection is not configured for production.");
    }
    const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
    const defaultPort = (process.env.DB_HOST || "").toLowerCase().includes(".tidbcloud.")
      ? "4000"
      : "3306";

    global.__vmakitecMysqlPool = mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || defaultPort),
      database: process.env.DB_NAME || "vmakitec_v3_dev",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      waitForConnections: true,
      connectionLimit: isServerless ? 5 : 10,
      maxIdle: isServerless ? 2 : 5,
      idleTimeout: 60000,
      queueLimit: 0,
      connectTimeout: 10000,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
      timezone: "Z",
      ssl: buildSslConfig(),
    });
  }
  return global.__vmakitecMysqlPool;
}

export async function query<T = unknown>(sql: string, params: unknown[] = []): Promise<T[]> {
  const pool = getPool();
  const [rows] = await pool.execute(sql, params as (string | number | null | boolean | Date)[]);
  return rows as T[];
}

export async function checkDbHealth(): Promise<{ ok: boolean; error?: string }> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database not configured." };
  }
  try {
    const pool = getPool();
    await pool.query("SELECT 1");
    return { ok: true };
  } catch (err) {
    console.error("[db:health]", err instanceof Error ? err.message : "Database connection failed");
    return { ok: false, error: "Database connection unavailable." };
  }
}
