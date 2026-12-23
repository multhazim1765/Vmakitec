-- VMAKITEC Additive Migration: Enquiries, Booking Requests & Outbound Mail Jobs
-- Version: 002_enquiries_bookings_mail_jobs.sql
-- Safe to apply on top of 001_initial_schema.sql. Non-destructive.
--
-- ROLLBACK NOTES:
--   DROP TABLE IF EXISTS outbound_mail_jobs;
--   DROP TABLE IF EXISTS rate_limits;
--   ALTER TABLE leads
--     DROP INDEX idx_leads_public_ref,
--     DROP INDEX idx_leads_request_type,
--     DROP INDEX idx_leads_booking_status,
--     DROP COLUMN public_ref,
--     DROP COLUMN request_type,
--     DROP COLUMN booking_status,
--     DROP COLUMN preferred_consultation_at,
--     DROP COLUMN deadline_note,
--     DROP COLUMN selection_json;

ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS public_ref VARCHAR(32) NULL AFTER id,
  ADD COLUMN IF NOT EXISTS request_type ENUM('enquiry', 'booking') NOT NULL DEFAULT 'enquiry' AFTER public_ref,
  ADD COLUMN IF NOT EXISTS booking_status ENUM('pending_review', 'contacted', 'confirmed', 'declined') NULL AFTER status,
  ADD COLUMN IF NOT EXISTS preferred_consultation_at VARCHAR(64) NULL AFTER budget,
  ADD COLUMN IF NOT EXISTS deadline_note VARCHAR(120) NULL AFTER preferred_consultation_at,
  ADD COLUMN IF NOT EXISTS selection_json LONGTEXT NULL AFTER description;

CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_public_ref ON leads (public_ref);
CREATE INDEX IF NOT EXISTS idx_leads_request_type ON leads (request_type);
CREATE INDEX IF NOT EXISTS idx_leads_booking_status ON leads (booking_status);

-- Independent outbound email job tracking (2 jobs per saved request)
CREATE TABLE IF NOT EXISTS outbound_mail_jobs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  lead_id INT UNSIGNED NOT NULL,
  public_ref VARCHAR(32) NULL,
  message_type ENUM('staff_alert', 'customer_receipt') NOT NULL,
  request_type ENUM('enquiry', 'booking') NULL,
  recipient VARCHAR(191) NOT NULL,
  reply_to VARCHAR(191) NULL,
  subject VARCHAR(255) NULL,
  status ENUM('pending', 'processing', 'simulated', 'smtp_accepted', 'failed', 'unknown') NOT NULL DEFAULT 'pending',
  attempt_count INT UNSIGNED NOT NULL DEFAULT 0,
  provider_message_id VARCHAR(255) NULL,
  last_error_code VARCHAR(80) NULL,
  last_attempt_at DATETIME NULL,
  accepted_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_mail_job_lead_type (lead_id, message_type),
  INDEX idx_mail_jobs_status (status, last_attempt_at),
  CONSTRAINT fk_mail_jobs_lead FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Shared server-side rate limiter buckets
CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key VARCHAR(191) PRIMARY KEY,
  hit_count INT UNSIGNED NOT NULL DEFAULT 1,
  window_start DATETIME NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
