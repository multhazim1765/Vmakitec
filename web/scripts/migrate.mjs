import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";

const dryRun = process.argv.includes("--dry-run");
const allowCreateDb =
  process.argv.includes("--create-db") || process.env.ALLOW_CREATE_DB === "true";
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

function buildSslConfig(host) {
  const isTidbCloud =
    host.toLowerCase().endsWith(".tidbcloud.com") || host.toLowerCase().includes(".tidbcloud.");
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

function splitStatements(sql) {
  return sql
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) =>
      s
        .split(/\r?\n/)
        .filter((line) => !line.trim().startsWith("--"))
        .join("\n")
        .trim()
    )
    .filter(Boolean);
}

function normalizeSql(raw) {
  return raw.replace(/\r\n/g, "\n");
}

async function run() {
  loadEnvFile();
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const host = process.env.DB_HOST || "127.0.0.1";
  const isTidbCloud = host.toLowerCase().includes(".tidbcloud.");
  const port = Number(process.env.DB_PORT || (isTidbCloud ? "4000" : "3306"));
  const database = process.env.DB_NAME || "vmakitec_v3_dev";
  const user = process.env.DB_USER || "root";
  const password = process.env.DB_PASSWORD || "";
  const ssl = buildSslConfig(host);

  console.log(
    `[migrate] Found ${files.length} migration file(s). Mode: ${dryRun ? "DRY RUN" : "APPLY"} | TLS: ${ssl ? "verified (TLSv1.2+)" : "off (local)"}`
  );
  for (const f of files) {
    const content = normalizeSql(fs.readFileSync(path.join(migrationsDir, f), "utf8"));
    const checksum = crypto.createHash("sha256").update(content).digest("hex").slice(0, 16);
    console.log(`  - ${f} (sha256:${checksum}, ${content.length} bytes)`);
  }

  if (dryRun) {
    console.log("[migrate] Dry run complete. No database changes made.");
    return;
  }

  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    database: allowCreateDb ? undefined : database,
    ssl,
    connectTimeout: 10000,
    multipleStatements: false,
  });

  try {
    if (allowCreateDb) {
      await conn.query(
        `CREATE DATABASE IF NOT EXISTS \`${database.replace(/`/g, "")}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      await conn.query(`USE \`${database.replace(/`/g, "")}\``);
    }

    await conn.query("SELECT 1");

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
      const raw = fs.readFileSync(path.join(migrationsDir, f), "utf8");
      const content = normalizeSql(raw);
      const checksum = crypto.createHash("sha256").update(content).digest("hex");
      const crlfChecksum = crypto
        .createHash("sha256")
        .update(content.replace(/\n/g, "\r\n"))
        .digest("hex");
      if (applied.has(f)) {
        const stored = applied.get(f);
        if (stored !== checksum && stored !== crlfChecksum) {
          throw new Error(
            `Checksum mismatch for already-applied migration "${f}" (stored: ${String(stored).slice(0, 12)}, current: ${checksum.slice(0, 12)}). Refusing to continue.`
          );
        }
        console.log(`[migrate] Verified already applied: ${f}`);
        continue;
      }

      console.log(`[migrate] Applying: ${f}...`);
      const statements = splitStatements(content);
      for (const stmt of statements) {
        // TiDB Cloud requires separate ALTER TABLE statements when adding multiple columns in order
        const steps =
          isTidbCloud && /^ALTER TABLE\s+[`\w]+\s+ADD COLUMN/i.test(stmt)
            ? (() => {
                const match = stmt.match(/^(ALTER TABLE\s+[`\w]+)\s+([\s\S]+)$/i);
                if (!match) return [stmt];
                const prefix = match[1];
                return match[2]
                  .split(/,\s*(?=ADD COLUMN)/i)
                  .map((part) => `${prefix} ${part.trim()}`);
              })()
            : [stmt];
        for (const step of steps) {
          await conn.query(step);
        }
      }
      await conn.query("INSERT INTO schema_migrations (filename, checksum) VALUES (?, ?)", [
        f,
        checksum,
      ]);
      console.log(`[migrate] Applied: ${f} (${statements.length} statements)`);
    }

    const [tables] = await conn.query("SHOW TABLES");
    console.log(`[migrate] All migrations complete. Tables verified: ${tables.length}`);
  } finally {
    await conn.end();
  }
}

run().catch((err) => {
  console.error("[migrate] Error:", err.code || "migration or checksum check failed", err.errno || "");
  process.exit(1);
});
