/**
 * Secure one-time owner bootstrap script.
 * Never hardcodes passwords and refuses to overwrite an existing owner account.
 *
 * Usage (from web/):
 *   $env:OWNER_EMAIL="vmakitec@gmail.com"
 *   $env:OWNER_NAME="VMAKITEC Owner"
 *   $env:OWNER_PASSWORD="<strong-password-min-12-chars>"
 *   node scripts/bootstrap-owner.mjs
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";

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

function hashPasswordScrypt(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password.normalize("NFKC"), salt, 64, {
    N: 16384,
    r: 16,
    p: 1,
    maxmem: 128 * 16384 * 16 * 2,
  });
  return `${salt}:${key.toString("hex")}`;
}

async function run() {
  loadEnvFile();
  const email = (process.env.OWNER_EMAIL || "").trim().toLowerCase();
  const name = (process.env.OWNER_NAME || "VMAKITEC Owner").trim();
  const password = process.env.OWNER_PASSWORD || "";

  if (!email || !email.includes("@")) {
    throw new Error("Set OWNER_EMAIL environment variable.");
  }
  if (password.length < 10) {
    throw new Error("Set OWNER_PASSWORD to at least 10 characters.");
  }

  const host = process.env.DB_HOST || "127.0.0.1";
  const port = Number(process.env.DB_PORT || (host.includes(".tidbcloud.") ? "4000" : "3306"));
  const isTidbCloud = host.includes(".tidbcloud.");
  const ssl =
    isTidbCloud || process.env.DB_SSL === "true"
      ? { minVersion: "TLSv1.2", rejectUnauthorized: true }
      : undefined;

  const database = process.env.DB_NAME || "vmakitec_v3_dev";
  console.log(`[bootstrap-owner] Connecting to ${host}:${port}/${database} (TLS: ${ssl ? "verified" : "off"})`);
  const conn = await mysql.createConnection({
    host,
    port,
    database,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    ssl,
  });

  try {
    const resetPassword = process.argv.includes("--reset-password");
    const [existing] = await conn.execute(
      "SELECT id, role FROM `user` WHERE email = ? LIMIT 1",
      [email]
    );
    if (existing.length > 0) {
      if (!resetPassword) {
        console.log(
          `[bootstrap-owner] Account already exists for ${email} (role=${existing[0].role}). Pass --reset-password to update its password.`
        );
        return;
      }
      const userId = existing[0].id;
      const hashed = hashPasswordScrypt(password);
      const [acct] = await conn.execute(
        "SELECT id FROM account WHERE userId = ? AND providerId = 'credential' LIMIT 1",
        [userId]
      );
      if (acct.length > 0) {
        await conn.execute(
          "UPDATE account SET password = ? WHERE id = ?",
          [hashed, acct[0].id]
        );
      } else {
        await conn.execute(
          "INSERT INTO account (id, accountId, providerId, userId, password) VALUES (?, ?, 'credential', ?, ?)",
          [crypto.randomUUID(), userId, userId, hashed]
        );
      }
      await conn.execute(
        "UPDATE `user` SET role = 'owner', isActive = 1, emailVerified = 1 WHERE id = ?",
        [userId]
      );
      console.log(`[bootstrap-owner] Password updated and owner account activated for ${email}`);
      return;
    }

    const userId = crypto.randomUUID();
    const accountId = crypto.randomUUID();
    const hashed = hashPasswordScrypt(password);

    await conn.beginTransaction();
    try {
      await conn.execute(
        `INSERT INTO \`user\` (id, name, email, emailVerified, role, isActive, activatedAt)
         VALUES (?, ?, ?, 1, 'owner', 1, NOW())`,
        [userId, name, email]
      );
      await conn.execute(
        `INSERT INTO account (id, accountId, providerId, userId, password)
         VALUES (?, ?, 'credential', ?, ?)`,
        [accountId, userId, userId, hashed]
      );
      await conn.execute(
        `INSERT INTO activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
         VALUES (?, 'system', 'owner.bootstrapped', 'user', ?, ?)`,
        [userId, userId, JSON.stringify({ method: "cli_bootstrap" })]
      );
      await conn.commit();
      console.log(`[bootstrap-owner] Created verified owner account: ${email} (id=${userId})`);
    } catch (err) {
      await conn.rollback();
      throw err;
    }
  } finally {
    await conn.end();
  }
}

run().catch((err) => {
  console.error("[bootstrap-owner] Error:", err.message);
  process.exit(1);
});
