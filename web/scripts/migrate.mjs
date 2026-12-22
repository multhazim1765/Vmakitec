import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";

const dryRun = process.argv.includes("--dry-run");
const migrationsDir = path.resolve(process.cwd(), "database", "migrations");

function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

async function run() {
  loadEnvFile();
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  console.log(`[migrate] Found ${files.length} migration file(s). Mode: ${dryRun ? "DRY RUN" : "APPLY"}`);
  for (const f of files) {
    const content = fs.readFileSync(path.join(migrationsDir, f), "utf8");
    const checksum = crypto.createHash("sha256").update(content).digest("hex").slice(0, 16);
    console.log(`  - ${f} (sha256:${checksum}, ${content.length} bytes)`);
  }

  if (dryRun) {
    console.log("[migrate] Dry run complete. No database changes made.");
    return;
  }

  const host = process.env.DB_HOST || "127.0.0.1";
  const port = Number(process.env.DB_PORT || "3306");
  const database = process.env.DB_NAME || "vmakitec_v3_dev";
  const user = process.env.DB_USER || "root";
  const password = process.env.DB_PASSWORD || "";

  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: true,
    ssl:
      process.env.DB_SSL === "true"
        ? process.env.DB_CA_PATH
          ? { ca: fs.readFileSync(process.env.DB_CA_PATH, "utf8") }
          : { rejectUnauthorized: false }
        : undefined,
  });

  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${database.replace(/`/g, "")}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await conn.query(`USE \`${database.replace(/`/g, "")}\``);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        checksum VARCHAR(64) NOT NULL,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const [rows] = await conn.query("SELECT filename, checksum FROM schema_migrations");
    const applied = new Map(rows.map((r) => [r.filename, r.checksum]));

    for (const f of files) {
      const content = fs.readFileSync(path.join(migrationsDir, f), "utf8");
      const checksum = crypto.createHash("sha256").update(content).digest("hex");
      if (applied.has(f)) {
        console.log(`[migrate] Skipping already applied: ${f}`);
        continue;
      }
      console.log(`[migrate] Applying: ${f}...`);
      await conn.query(content);
      await conn.query("INSERT INTO schema_migrations (filename, checksum) VALUES (?, ?)", [f, checksum]);
      console.log(`[migrate] Applied: ${f}`);
    }
    console.log("[migrate] All migrations complete.");
  } finally {
    await conn.end();
  }
}

run().catch((err) => {
  console.error("[migrate] Error:", err.message);
  process.exit(1);
});
