-- VMAKITEC Additive Migration: Admin Portal, Dynamic Services, Pricing & Lead CRM
-- Version: 003_admin_services_and_leads.sql
-- Safe to apply on top of 001_initial_schema.sql and 002_enquiries_bookings_mail_jobs.sql.
-- Compatible with TiDB Cloud Starter, MySQL 8, and MariaDB 10.4+.
--
-- ROLLBACK NOTES:
--   DROP TABLE IF EXISTS lead_status_history;
--   DROP TABLE IF EXISTS lead_followups;
--   DROP TABLE IF EXISTS lead_notes;
--   DROP TABLE IF EXISTS service_revisions;
--   DROP TABLE IF EXISTS service_package_addons;
--   DROP TABLE IF EXISTS service_addons;
--   DROP TABLE IF EXISTS service_package_features;
--   DROP TABLE IF EXISTS service_packages;
--   DROP TABLE IF EXISTS service_page_content;
--   (Optional) Remove added columns from services and leads if reverting fully.

ALTER TABLE services
  ADD COLUMN IF NOT EXISTS short_label VARCHAR(80) NULL,
  ADD COLUMN IF NOT EXISTS category VARCHAR(80) NULL,
  ADD COLUMN IF NOT EXISTS icon VARCHAR(60) NULL,
  ADD COLUMN IF NOT EXISTS image_url VARCHAR(500) NULL,
  ADD COLUMN IF NOT EXISTS deliverables_json LONGTEXT NULL,
  ADD COLUMN IF NOT EXISTS timeline VARCHAR(120) NULL,
  ADD COLUMN IF NOT EXISTS notes TEXT NULL,
  ADD COLUMN IF NOT EXISTS unit_label VARCHAR(120) NULL,
  ADD COLUMN IF NOT EXISTS unit_price_inr INT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS unit_max_qty INT UNSIGNED NOT NULL DEFAULT 10,
  ADD COLUMN IF NOT EXISTS is_monthly TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS seo_title VARCHAR(191) NULL,
  ADD COLUMN IF NOT EXISTS seo_description VARCHAR(320) NULL,
  ADD COLUMN IF NOT EXISTS is_featured TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'published',
  ADD COLUMN IF NOT EXISTS archived_at DATETIME NULL,
  ADD COLUMN IF NOT EXISTS updated_by VARCHAR(64) NULL;

ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS follow_up_at DATETIME NULL,
  ADD COLUMN IF NOT EXISTS last_contacted_at DATETIME NULL;

CREATE TABLE IF NOT EXISTS service_packages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  service_id INT UNSIGNED NOT NULL,
  name VARCHAR(80) NOT NULL,
  tier_key VARCHAR(40) NULL,
  price_inr INT UNSIGNED NOT NULL DEFAULT 0,
  billing_type ENUM('one-time', 'monthly') NOT NULL DEFAULT 'one-time',
  scope_line VARCHAR(255) NOT NULL,
  excluded_features_json LONGTEXT NULL,
  revisions VARCHAR(80) NULL,
  support_duration VARCHAR(80) NULL,
  delivery_timeline VARCHAR(120) NULL,
  is_recommended TINYINT(1) NOT NULL DEFAULT 0,
  is_custom_quote TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'published',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_service_package_tier (service_id, tier_key),
  INDEX idx_service_packages_service (service_id, status, sort_order),
  CONSTRAINT fk_service_packages_service FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS service_package_features (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  package_id INT UNSIGNED NOT NULL,
  feature_text VARCHAR(255) NOT NULL,
  is_included TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  INDEX idx_pkg_features_pkg (package_id, sort_order),
  CONSTRAINT fk_pkg_features_pkg FOREIGN KEY (package_id) REFERENCES service_packages(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS service_addons (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  service_id INT UNSIGNED NOT NULL,
  addon_key VARCHAR(80) NULL,
  name VARCHAR(160) NOT NULL,
  description VARCHAR(320) NULL,
  price_inr INT UNSIGNED NOT NULL DEFAULT 0,
  pricing_unit VARCHAR(60) NOT NULL DEFAULT 'flat',
  input_type ENUM('checkbox', 'quantity') NOT NULL DEFAULT 'checkbox',
  min_qty INT UNSIGNED NOT NULL DEFAULT 0,
  max_qty INT UNSIGNED NOT NULL DEFAULT 1,
  default_qty INT UNSIGNED NOT NULL DEFAULT 0,
  is_enabled TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_service_addon_key (service_id, addon_key),
  INDEX idx_service_addons_service (service_id, is_enabled, sort_order),
  CONSTRAINT fk_service_addons_service FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS service_package_addons (
  package_id INT UNSIGNED NOT NULL,
  addon_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (package_id, addon_id),
  CONSTRAINT fk_pkg_addon_pkg FOREIGN KEY (package_id) REFERENCES service_packages(id) ON DELETE CASCADE,
  CONSTRAINT fk_pkg_addon_addon FOREIGN KEY (addon_id) REFERENCES service_addons(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS service_page_content (
  id TINYINT UNSIGNED PRIMARY KEY,
  eyebrow VARCHAR(120) NOT NULL,
  hero_heading VARCHAR(191) NOT NULL,
  hero_description TEXT NOT NULL,
  custom_heading VARCHAR(191) NOT NULL,
  custom_description VARCHAR(320) NOT NULL,
  custom_cta_label VARCHAR(80) NOT NULL,
  pricing_disclaimer TEXT NOT NULL,
  seo_title VARCHAR(191) NOT NULL,
  seo_description VARCHAR(320) NOT NULL,
  updated_by VARCHAR(64) NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS service_revisions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  service_id INT UNSIGNED NOT NULL,
  actor_id VARCHAR(64) NULL,
  action VARCHAR(60) NOT NULL,
  snapshot_json LONGTEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_service_revisions_service (service_id, created_at),
  CONSTRAINT fk_service_revisions_service FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lead_notes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  lead_id INT UNSIGNED NOT NULL,
  author_id VARCHAR(64) NULL,
  author_name VARCHAR(120) NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_lead_notes_lead (lead_id, created_at),
  CONSTRAINT fk_lead_notes_lead FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lead_followups (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  lead_id INT UNSIGNED NOT NULL,
  assigned_to VARCHAR(64) NULL,
  scheduled_at DATETIME NOT NULL,
  note VARCHAR(320) NOT NULL,
  status ENUM('open', 'done', 'cancelled') NOT NULL DEFAULT 'open',
  created_by VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_lead_followups_lead (lead_id, status, scheduled_at),
  CONSTRAINT fk_lead_followups_lead FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lead_status_history (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  lead_id INT UNSIGNED NOT NULL,
  actor_id VARCHAR(64) NULL,
  actor_name VARCHAR(120) NULL,
  field_name VARCHAR(40) NOT NULL,
  old_value VARCHAR(80) NULL,
  new_value VARCHAR(80) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_lead_history_lead (lead_id, created_at),
  CONSTRAINT fk_lead_history_lead FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
