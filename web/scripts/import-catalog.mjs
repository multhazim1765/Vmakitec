/**
 * Idempotent importer: migrates catalog.mjs (11 services, 33 packages, extras)
 * into TiDB / MySQL / MariaDB without overwriting existing administrator edits.
 *
 * Usage (from web/):
 *   node scripts/import-catalog.mjs --dry-run
 *   node scripts/import-catalog.mjs
 */
import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";
import { catalog, tiers } from "../src/components/services-pricing/catalog.mjs";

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

function buildSslConfig(host) {
  const isTidbCloud = host.toLowerCase().includes(".tidbcloud.");
  const explicitTrue = process.env.DB_SSL === "true";
  const explicitFalse = process.env.DB_SSL === "false";
  if (!(isTidbCloud ? true : explicitTrue && !explicitFalse)) return undefined;
  const caPath = process.env.DB_CA_PATH?.trim();
  if (caPath && fs.existsSync(caPath)) {
    return { ca: fs.readFileSync(caPath, "utf8"), minVersion: "TLSv1.2", rejectUnauthorized: true };
  }
  return { minVersion: "TLSv1.2", rejectUnauthorized: true };
}

function slugKey(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70);
}

async function run() {
  loadEnvFile();
  const totalPlans = catalog.reduce((sum, s) => sum + s.plans.length, 0);
  const totalExtras = catalog.reduce((sum, s) => sum + s.extras.length, 0);
  console.log(
    `[import-catalog] Source catalog.mjs: ${catalog.length} services, ${totalPlans} packages, ${totalExtras} extras. Mode: ${dryRun ? "DRY RUN" : "APPLY"}`
  );

  if (dryRun) {
    for (const s of catalog) {
      console.log(`  - ${s.id} (${s.title}): ${s.plans.length} plans, ${s.extras.length} extras, unit="${s.unit[0]}"`);
    }
    return;
  }

  const host = process.env.DB_HOST || "127.0.0.1";
  const port = Number(process.env.DB_PORT || (host.includes(".tidbcloud.") ? "4000" : "3306"));
  const database = process.env.DB_NAME || "vmakitec_v3_dev";
  const conn = await mysql.createConnection({
    host,
    port,
    database,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    ssl: buildSslConfig(host),
  });

  const stats = {
    servicesCreated: 0,
    servicesPreserved: 0,
    packagesCreated: 0,
    packagesPreserved: 0,
    addonsCreated: 0,
    addonsPreserved: 0,
  };

  try {
    // 1. Default editable Services page copy (only insert if missing)
    await conn.execute(
      `INSERT IGNORE INTO service_page_content
       (id, eyebrow, hero_heading, hero_description, custom_heading, custom_description, custom_cta_label, pricing_disclaimer, seo_title, seo_description)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        "SERVICES / CAPABILITIES",
        "Built around your business",
        "Transparent starting rates in INR across all service categories. Customize any package or build a tailored brief before you request a written quote.",
        "Need a different scope?",
        "Combine services or tell us what you want to build.",
        "Build a custom brief",
        "All rates in INR. Applicable taxes and third-party fees are extra. We confirm the scope and final price in writing before work starts.",
        "Services & Pricing",
        "Explore customizable service packages in INR across websites, e-commerce, mobile apps, web apps, AI, automation, data analytics, UI/UX, 3D archviz, branding, and maintenance.",
      ]
    );

    // 2. Import each service, its 3 packages, package features, and addons idempotently
    for (let sIdx = 0; sIdx < catalog.length; sIdx++) {
      const s = catalog[sIdx];
      const [existingRows] = await conn.execute(
        "SELECT id FROM services WHERE slug = ? LIMIT 1",
        [s.id]
      );

      let serviceId;
      if (existingRows.length > 0) {
        serviceId = existingRows[0].id;
        stats.servicesPreserved++;
      } else {
        const minPrice = Math.min(...s.plans.map((p) => Number(p[0])));
        const [ins] = await conn.execute(
          `INSERT INTO services
           (slug, title, short_label, category, short_description, description, starting_price, notes,
            unit_label, unit_price_inr, unit_max_qty, is_monthly, sort_order, is_published, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'published')`,
          [
            s.id,
            s.title,
            s.label,
            s.label,
            s.intro,
            s.intro,
            `₹${minPrice.toLocaleString("en-IN")}${s.monthly ? "/mo" : ""}`,
            s.note,
            s.unit[0],
            Number(s.unit[1]),
            Number(s.unit[2]),
            s.monthly ? 1 : 0,
            sIdx,
          ]
        );
        serviceId = ins.insertId;
        stats.servicesCreated++;
      }

      // Packages
      const createdPkgIds = [];
      for (let pIdx = 0; pIdx < s.plans.length; pIdx++) {
        const [price, scope, ...features] = s.plans[pIdx];
        const tierName = tiers[pIdx] || `Tier ${pIdx + 1}`;
        const tierKey = slugKey(tierName);
        const [existingPkg] = await conn.execute(
          "SELECT id FROM service_packages WHERE service_id = ? AND tier_key = ? LIMIT 1",
          [serviceId, tierKey]
        );

        let packageId;
        if (existingPkg.length > 0) {
          packageId = existingPkg[0].id;
          stats.packagesPreserved++;
        } else {
          const [insPkg] = await conn.execute(
            `INSERT INTO service_packages
             (service_id, name, tier_key, price_inr, billing_type, scope_line, is_recommended, is_custom_quote, sort_order, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 'published')`,
            [
              serviceId,
              tierName,
              tierKey,
              Number(price),
              s.monthly ? "monthly" : "one-time",
              String(scope),
              pIdx === 1 ? 1 : 0,
              pIdx,
            ]
          );
          packageId = insPkg.insertId;
          stats.packagesCreated++;

          // Insert features for newly created package
          for (let fIdx = 0; fIdx < features.length; fIdx++) {
            await conn.execute(
              `INSERT INTO service_package_features (package_id, feature_text, is_included, sort_order)
               VALUES (?, ?, 1, ?)`,
              [packageId, String(features[fIdx]), fIdx]
            );
          }
        }
        createdPkgIds.push(packageId);
      }

      // Addons (extras)
      for (let eIdx = 0; eIdx < s.extras.length; eIdx++) {
        const [name, rate] = s.extras[eIdx];
        const addonKey = slugKey(name);
        const [existingAddon] = await conn.execute(
          "SELECT id FROM service_addons WHERE service_id = ? AND addon_key = ? LIMIT 1",
          [serviceId, addonKey]
        );

        let addonId;
        if (existingAddon.length > 0) {
          addonId = existingAddon[0].id;
          stats.addonsPreserved++;
        } else {
          const [insAddon] = await conn.execute(
            `INSERT INTO service_addons
             (service_id, addon_key, name, price_inr, pricing_unit, input_type, min_qty, max_qty, default_qty, is_enabled, sort_order)
             VALUES (?, ?, ?, ?, ?, 'checkbox', 0, 1, 0, 1, ?)`,
            [serviceId, addonKey, String(name), Number(rate), s.monthly ? "per month" : "flat", eIdx]
          );
          addonId = insAddon.insertId;
          stats.addonsCreated++;
        }

        // Link addon to all packages of this service idempotently
        for (const pkgId of createdPkgIds) {
          await conn.execute(
            "INSERT IGNORE INTO service_package_addons (package_id, addon_id) VALUES (?, ?)",
            [pkgId, addonId]
          );
        }
      }
    }

    console.log("[import-catalog] Complete:", JSON.stringify(stats));
  } finally {
    await conn.end();
  }
}

run().catch((err) => {
  console.error("[import-catalog] Error:", err.code || err.message);
  process.exit(1);
});
