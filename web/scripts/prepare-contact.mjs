// Explicit production release check. Never invoked by the application or a normal build.
import { readdirSync, readFileSync } from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import mysql from "mysql2/promise";
import nodemailer from "nodemailer";

const env = process.env;
const files = {
  "001_initial_schema.sql": "1d7202268c79b1e4b5ecf731e10a4a89084551a14f99f19aede7a944aead5f1f",
  "002_enquiries_bookings_mail_jobs.sql": "ac5981d226e0087f89320bb9d4ebd4064cc1dca54250748702c4e78a639b0784"
};

async function prepare() {
  if (env.VERCEL_ENV !== "production" || !env.DB_HOST?.endsWith(".tidbcloud.com") ||
      env.DB_NAME !== "vmakitec_prod" || !env.DB_USER || !env.DB_PASSWORD ||
      env.CONTACT_MAIL_DRY_RUN !== "false" || !env.CONTACT_TEAM_CC ||
      env.ALLOW_CREATE_DB === "true") throw new Error("guard");
  const base = "database/migrations/";
  const names = readdirSync(base).filter(name => name.endsWith(".sql"));
  if (names.length !== 2 || names.some(name =>
    createHash("sha256").update(readFileSync(base + name)).digest("hex") !== files[name]
  )) throw new Error("migration set");
  const db = await mysql.createConnection({
    host: env.DB_HOST, port: Number(env.DB_PORT || 4000), user: env.DB_USER,
    password: env.DB_PASSWORD, database: env.DB_NAME,
    ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true }
  });
  try {
    const [existing] = await db.query("SHOW TABLES");
    console.log("[contact] Existing tables:", existing.length);
    execFileSync(process.execPath, ["scripts/migrate.mjs"], { stdio: "inherit" });
    // Exercise the write path inside a transaction. No dispatch code is called.
    await db.beginTransaction();
    try {
      const key = randomUUID();
      await db.execute("INSERT INTO rate_limits (bucket_key, window_start) VALUES (?, NOW())", [key]);
      const [lead] = await db.execute(
        "INSERT INTO leads (public_ref,request_type,name,email,phone,service,description,status,submission_hash,source) VALUES (?, 'enquiry','Release check','test@example.invalid','0000000000','Other','Rollback check','new',?,'website')",
        [key.slice(0, 24), key]
      );
      await db.query("SELECT id FROM user WHERE role IN ('owner','project_manager') AND isActive=1 LIMIT 0");
      await db.query("SELECT user_id, title, body, link_url, type FROM notifications LIMIT 0");
      await db.execute("INSERT INTO activity_logs (actor_id,actor_role,action,entity_type,entity_id,metadata) VALUES (NULL,'visitor','lead.created','lead',?,?)", [String(lead.insertId), "{}"]);
      for (const kind of ["staff_alert", "customer_receipt"]) {
        await db.execute("INSERT INTO outbound_mail_jobs (lead_id,message_type,recipient,status,attempt_count) VALUES (?,?,'test@example.invalid','pending',0)", [lead.insertId, kind]);
      }
    } finally {
      await db.rollback();
    }
    console.log("[contact] Transaction verified and rolled back");
  } finally {
    await db.end();
  }

  const cc = new Set(env.CONTACT_TEAM_CC.split(",").map(v => v.trim().toLowerCase()));
  if (cc.size !== 2 || cc.has("vmakitec@gmail.com") || [...cc].some(v => !/^[a-z0-9._%+-]+@gmail\.com$/.test(v))) {
    throw new Error("CC config");
  }
  if (env.SMTP_HOST !== "smtp.resend.com" || !env.SMTP_USER || !env.SMTP_PASSWORD) throw new Error("SMTP config");
  const secure = env.SMTP_SECURE === "true";
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST, port: Number(env.SMTP_PORT || 587), secure, requireTLS: !secure,
    connectionTimeout: 10000, socketTimeout: 10000, greetingTimeout: 10000,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD }
  });
  await transport.verify();
  console.log("[contact] Resend SMTP authentication verified. No email sent.");
}
prepare().catch(err => {
  const safe = ["guard", "migration set", "SMTP config", "CC config"].includes(err.message);
  console.error("[contact] Release check failed", safe ? err.message : err.code || "check migration log", err.errno || "");
  process.exitCode = 1;
});
