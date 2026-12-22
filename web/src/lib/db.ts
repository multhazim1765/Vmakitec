import mysql from "mysql2/promise";
import fs from "node:fs";

declare global {
  // eslint-disable-next-line no-var
  var __vmakitecMysqlPool: mysql.Pool | undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DB_HOST && process.env.DB_NAME && process.env.DB_USER);
}

export function getPool(): mysql.Pool {
  if (!global.__vmakitecMysqlPool) {
    const ssl =
      process.env.DB_SSL === "true"
        ? process.env.DB_CA_PATH && fs.existsSync(process.env.DB_CA_PATH)
          ? { ca: fs.readFileSync(process.env.DB_CA_PATH, "utf8") }
          : { rejectUnauthorized: true }
        : undefined;

    global.__vmakitecMysqlPool = mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || "3306"),
      database: process.env.DB_NAME || "vmakitec_v3_dev",
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      timezone: "Z",
      ssl,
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
    return { ok: false, error: "MySQL environment variables not configured." };
  }
  try {
    const pool = getPool();
    await pool.query("SELECT 1");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Database connection failed" };
  }
}
