import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import mysql from "mysql2/promise";

const dryRun = process.argv.includes("--dry-run");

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

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function run() {
  loadEnvFile();
  const sqlitePath = path.resolve(
    process.cwd(),
    process.env.LEGACY_SQLITE_PATH || "../database/database.sqlite"
  );

  if (!fs.existsSync(sqlitePath)) {
    throw new Error(`Legacy SQLite database not found at ${sqlitePath}`);
  }

  const sqlite = new DatabaseSync(sqlitePath, { readOnly: true });
  const counts = {};
  for (const table of ["services", "projects", "leads", "testimonials", "users"]) {
    try {
      counts[table] = sqlite.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c;
    } catch {
      counts[table] = 0;
    }
  }

  console.log("[import-laravel] Source:", sqlitePath);
  console.log("[import-laravel] Reconciliation summary (source counts):", counts);

  if (dryRun) {
    console.log("[import-laravel] Dry run mode — no rows written to MySQL.");
    sqlite.close();
    return;
  }

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || "3306"),
    database: process.env.DB_NAME || "vmakitec_v3_dev",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
  });

  try {
    await conn.beginTransaction();

    const services = sqlite.prepare("SELECT * FROM services").all();
    let migratedServices = 0;
    for (const s of services) {
      await conn.query(
        `INSERT INTO services (legacy_id, slug, title, short_description, starting_price, features, is_published)
         VALUES (?, ?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           starting_price = VALUES(starting_price),
           features = VALUES(features)`,
        [
          s.id,
          slugify(s.title),
          s.title,
          `${s.title} delivered by VMAKITEC for businesses in Chennai and across India.`,
          s.starting_price || null,
          typeof s.features === "string" ? s.features : JSON.stringify(s.features || []),
        ]
      );
      migratedServices++;
    }

    const leads = sqlite.prepare("SELECT * FROM leads").all();
    let migratedLeads = 0;
    for (const l of leads) {
      await conn.query(
        `INSERT INTO leads (legacy_id, name, email, phone, service, budget, description, status, source)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'new', 'legacy_import')
         ON DUPLICATE KEY UPDATE name = VALUES(name)`,
        [l.id, l.name, l.email, l.phone, l.service, l.budget || null, l.description]
      );
      migratedLeads++;
    }

    let migratedTestimonials = 0;
    const testimonials = sqlite.prepare("SELECT * FROM testimonials").all();
    for (const t of testimonials) {
      await conn.query(
        `INSERT INTO testimonials (legacy_id, client_name, role, company_name, project_name, feedback, rating, is_approved)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE feedback = VALUES(feedback), is_approved = VALUES(is_approved)`,
        [
          t.id,
          t.client_name,
          t.role || null,
          t.company_name || null,
          t.project_name || null,
          t.feedback,
          t.rating || null,
          t.is_approved ? 1 : 0,
        ]
      );
      migratedTestimonials++;
    }

    await conn.commit();
    console.log("[import-laravel] Migrated:", {
      services: migratedServices,
      leads: migratedLeads,
      testimonials: migratedTestimonials,
    });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    await conn.end();
    sqlite.close();
  }
}

run().catch((err) => {
  console.error("[import-laravel] Error:", err.message);
  process.exit(1);
});
