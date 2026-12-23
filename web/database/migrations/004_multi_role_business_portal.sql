-- VMAKITEC Additive Migration: Multi-Role Business Management Portal
-- Version: 004_multi_role_business_portal.sql
-- Safe additive migration on top of 001, 002, and 003.
-- Compatible with TiDB Cloud Starter, MySQL 8, and MariaDB 10.4+.
--
-- ROLLBACK NOTES:
--   DROP TABLE IF EXISTS revision_comments;
--   DROP TABLE IF EXISTS project_revisions;
--   DROP TABLE IF EXISTS project_previews;
--   DROP TABLE IF EXISTS project_milestones;
--   DROP TABLE IF EXISTS project_members;
--   DROP TABLE IF EXISTS manager_team_members;
--   DROP TABLE IF EXISTS user_status_history;
--   DROP TABLE IF EXISTS user_permissions;
--   DROP TABLE IF EXISTS invitation_mail_jobs;

ALTER TABLE `user`
  ADD COLUMN IF NOT EXISTS display_ref VARCHAR(32) NULL,
  ADD COLUMN IF NOT EXISTS designation VARCHAR(120) NULL,
  ADD COLUMN IF NOT EXISTS department VARCHAR(120) NULL,
  ADD COLUMN IF NOT EXISTS reporting_manager_id VARCHAR(64) NULL,
  ADD COLUMN IF NOT EXISTS archived_at DATETIME NULL,
  ADD COLUMN IF NOT EXISTS last_login_at DATETIME NULL;

ALTER TABLE invitations
  ADD COLUMN IF NOT EXISTS phone VARCHAR(40) NULL,
  ADD COLUMN IF NOT EXISTS designation VARCHAR(120) NULL,
  ADD COLUMN IF NOT EXISTS department VARCHAR(120) NULL,
  ADD COLUMN IF NOT EXISTS company_name VARCHAR(191) NULL,
  ADD COLUMN IF NOT EXISTS reporting_manager_id VARCHAR(64) NULL,
  ADD COLUMN IF NOT EXISTS project_ids_json LONGTEXT NULL,
  ADD COLUMN IF NOT EXISTS permissions_json LONGTEXT NULL,
  ADD COLUMN IF NOT EXISTS welcome_message TEXT NULL;

ALTER TABLE internal_projects
  ADD COLUMN IF NOT EXISTS project_ref VARCHAR(32) NULL,
  ADD COLUMN IF NOT EXISTS priority ENUM('low', 'medium', 'high', 'urgent') NOT NULL DEFAULT 'medium',
  ADD COLUMN IF NOT EXISTS client_summary TEXT NULL,
  ADD COLUMN IF NOT EXISTS source_lead_id INT UNSIGNED NULL;

CREATE TABLE IF NOT EXISTS user_permissions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  permission_key VARCHAR(120) NOT NULL,
  allowed TINYINT(1) NOT NULL DEFAULT 1,
  granted_by VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_permission (user_id, permission_key),
  CONSTRAINT fk_user_perm_user FOREIGN KEY (user_id) REFERENCES `user`(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS manager_team_members (
  manager_id VARCHAR(64) NOT NULL,
  member_id VARCHAR(64) NOT NULL,
  assigned_by VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (manager_id, member_id),
  CONSTRAINT fk_mtm_manager FOREIGN KEY (manager_id) REFERENCES `user`(id) ON DELETE CASCADE,
  CONSTRAINT fk_mtm_member FOREIGN KEY (member_id) REFERENCES `user`(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_members (
  project_id INT UNSIGNED NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  member_role ENUM('manager', 'employee', 'client') NOT NULL DEFAULT 'employee',
  assigned_by VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (project_id, user_id),
  INDEX idx_proj_members_user (user_id),
  CONSTRAINT fk_pm_project FOREIGN KEY (project_id) REFERENCES internal_projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_pm_user FOREIGN KEY (user_id) REFERENCES `user`(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_milestones (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id INT UNSIGNED NOT NULL,
  title VARCHAR(191) NOT NULL,
  stage_key VARCHAR(60) NULL,
  weight TINYINT UNSIGNED NOT NULL DEFAULT 10,
  status ENUM('pending', 'in_progress', 'completed') NOT NULL DEFAULT 'pending',
  due_date DATE NULL,
  completed_at DATETIME NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_client_visible TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_milestones_project (project_id, sort_order),
  CONSTRAINT fk_ms_project FOREIGN KEY (project_id) REFERENCES internal_projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_previews (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id INT UNSIGNED NOT NULL,
  title VARCHAR(191) NOT NULL,
  preview_type VARCHAR(60) NOT NULL DEFAULT 'staging_url',
  version VARCHAR(40) NOT NULL DEFAULT 'v1.0',
  description TEXT NULL,
  preview_url VARCHAR(500) NOT NULL,
  submitted_by VARCHAR(64) NULL,
  approval_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  reviewed_by VARCHAR(64) NULL,
  published_at DATETIME NULL,
  is_client_visible TINYINT(1) NOT NULL DEFAULT 0,
  expires_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_previews_project (project_id, approval_status),
  CONSTRAINT fk_pv_project FOREIGN KEY (project_id) REFERENCES internal_projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_revisions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  revision_ref VARCHAR(32) NOT NULL UNIQUE,
  project_id INT UNSIGNED NOT NULL,
  preview_id INT UNSIGNED NULL,
  requested_by VARCHAR(64) NULL,
  assigned_to VARCHAR(64) NULL,
  title VARCHAR(191) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('submitted', 'under_review', 'assigned', 'in_progress', 'ready_for_review', 'approved', 'closed') NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_revisions_project (project_id, status),
  CONSTRAINT fk_rev_project FOREIGN KEY (project_id) REFERENCES internal_projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS revision_comments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  revision_id INT UNSIGNED NOT NULL,
  author_id VARCHAR(64) NULL,
  author_name VARCHAR(120) NULL,
  body TEXT NOT NULL,
  is_internal TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_rev_comments_rev (revision_id, created_at),
  CONSTRAINT fk_rc_revision FOREIGN KEY (revision_id) REFERENCES project_revisions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS invitation_mail_jobs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invitation_id INT UNSIGNED NOT NULL,
  recipient VARCHAR(191) NOT NULL,
  status ENUM('pending', 'simulated', 'smtp_accepted', 'failed', 'unknown') NOT NULL DEFAULT 'pending',
  attempt_count INT UNSIGNED NOT NULL DEFAULT 0,
  provider_message_id VARCHAR(255) NULL,
  last_error_code VARCHAR(80) NULL,
  last_attempt_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_inv_mail_inv (invitation_id),
  CONSTRAINT fk_imj_invitation FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_status_history (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  actor_id VARCHAR(64) NULL,
  action VARCHAR(60) NOT NULL,
  old_value VARCHAR(80) NULL,
  new_value VARCHAR(80) NULL,
  reason VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ush_user (user_id, created_at),
  CONSTRAINT fk_ush_user FOREIGN KEY (user_id) REFERENCES `user`(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
