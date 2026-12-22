-- VMAKITEC 3.0 Relational MySQL Schema
-- Version: 001_initial_schema.sql
-- Charset: utf8mb4 / utf8mb4_unicode_ci

CREATE TABLE IF NOT EXISTS schema_migrations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  filename VARCHAR(255) NOT NULL UNIQUE,
  checksum VARCHAR(64) NOT NULL,
  applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ═══════════════════════════════════════════════════════════════════
-- BETTER AUTH CORE TABLES (Database-backed sessions & RBAC)
-- ═══════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS user (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(191) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  emailVerified TINYINT(1) NOT NULL DEFAULT 0,
  image TEXT NULL,
  role ENUM('owner', 'project_manager', 'employee', 'client') NOT NULL DEFAULT 'client',
  phone VARCHAR(40) NULL,
  title VARCHAR(191) NULL,
  clientId INT UNSIGNED NULL,
  isActive TINYINT(1) NOT NULL DEFAULT 1,
  invitedAt TIMESTAMP NULL,
  activatedAt TIMESTAMP NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_role (role),
  INDEX idx_user_client (clientId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS session (
  id VARCHAR(64) PRIMARY KEY,
  expiresAt DATETIME NOT NULL,
  token VARCHAR(255) NOT NULL UNIQUE,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  ipAddress VARCHAR(64) NULL,
  userAgent TEXT NULL,
  userId VARCHAR(64) NOT NULL,
  INDEX idx_session_user (userId),
  CONSTRAINT fk_session_user FOREIGN KEY (userId) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS account (
  id VARCHAR(64) PRIMARY KEY,
  accountId VARCHAR(255) NOT NULL,
  providerId VARCHAR(64) NOT NULL,
  userId VARCHAR(64) NOT NULL,
  accessToken TEXT NULL,
  refreshToken TEXT NULL,
  idToken TEXT NULL,
  accessTokenExpiresAt DATETIME NULL,
  refreshTokenExpiresAt DATETIME NULL,
  scope TEXT NULL,
  password TEXT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_account_user (userId),
  UNIQUE KEY uq_account_provider (providerId, accountId),
  CONSTRAINT fk_account_user FOREIGN KEY (userId) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS verification (
  id VARCHAR(64) PRIMARY KEY,
  identifier VARCHAR(255) NOT NULL,
  value VARCHAR(255) NOT NULL,
  expiresAt DATETIME NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_verification_identifier (identifier)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ═══════════════════════════════════════════════════════════════════
-- INVITATIONS (Invitation-based account activation)
-- ═══════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS invitations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL,
  name VARCHAR(191) NOT NULL,
  role ENUM('owner', 'project_manager', 'employee', 'client') NOT NULL,
  client_id INT UNSIGNED NULL,
  token_hash VARCHAR(64) NOT NULL UNIQUE,
  invited_by VARCHAR(64) NULL,
  expires_at DATETIME NOT NULL,
  accepted_at DATETIME NULL,
  revoked_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_invitations_email (email),
  INDEX idx_invitations_status (accepted_at, revoked_at, expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ═══════════════════════════════════════════════════════════════════
-- PUBLIC CONTENT & CMS
-- ═══════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS services (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  legacy_id INT UNSIGNED NULL UNIQUE,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(191) NOT NULL,
  short_description TEXT NOT NULL,
  description TEXT NULL,
  starting_price VARCHAR(60) NULL,
  features JSON NULL,
  technologies JSON NULL,
  example_project_slug VARCHAR(120) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS portfolio_projects (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  legacy_id INT UNSIGNED NULL UNIQUE,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(191) NOT NULL,
  summary TEXT NOT NULL,
  category VARCHAR(80) NOT NULL,
  client_name VARCHAR(191) NULL,
  industry VARCHAR(120) NULL,
  project_year VARCHAR(16) NULL,
  duration VARCHAR(80) NULL,
  services_provided JSON NULL,
  tech_stack JSON NULL,
  challenge TEXT NULL,
  approach TEXT NULL,
  design_process TEXT NULL,
  development_process TEXT NULL,
  outcome TEXT NULL,
  live_url VARCHAR(500) NULL,
  cover_image VARCHAR(500) NULL,
  gallery_images JSON NULL,
  mobile_images JSON NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'draft',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_portfolio_status (status, is_featured, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS team_members (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(191) NOT NULL,
  role VARCHAR(191) NOT NULL,
  title VARCHAR(191) NULL,
  location VARCHAR(120) NULL,
  photo_url VARCHAR(500) NULL,
  summary TEXT NULL,
  linkedin_url VARCHAR(500) NULL,
  github_url VARCHAR(500) NULL,
  skills JSON NULL,
  experience JSON NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS testimonials (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  legacy_id INT UNSIGNED NULL UNIQUE,
  client_name VARCHAR(191) NOT NULL,
  role VARCHAR(191) NULL,
  company_name VARCHAR(191) NULL,
  project_name VARCHAR(191) NULL,
  project_id INT UNSIGNED NULL,
  feedback TEXT NOT NULL,
  rating TINYINT UNSIGNED NULL,
  is_approved TINYINT(1) NOT NULL DEFAULT 0,
  approved_by VARCHAR(64) NULL,
  approved_at DATETIME NULL,
  submitted_by VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_testimonials_approved (is_approved)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS site_settings (
  `key` VARCHAR(120) PRIMARY KEY,
  value JSON NOT NULL,
  updated_by VARCHAR(64) NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ═══════════════════════════════════════════════════════════════════
-- PRIVATE BUSINESS OPERATIONS (CRM, PM, Tasks, Updates, Docs)
-- ═══════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS clients (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  company_name VARCHAR(191) NOT NULL,
  contact_name VARCHAR(191) NOT NULL,
  email VARCHAR(191) NOT NULL,
  phone VARCHAR(40) NULL,
  industry VARCHAR(120) NULL,
  location VARCHAR(191) NULL,
  status ENUM('active', 'inactive', 'lead') NOT NULL DEFAULT 'active',
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_clients_email (email),
  INDEX idx_clients_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS leads (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  legacy_id INT UNSIGNED NULL UNIQUE,
  name VARCHAR(191) NOT NULL,
  email VARCHAR(191) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  company_name VARCHAR(191) NULL,
  service VARCHAR(191) NOT NULL,
  budget VARCHAR(120) NULL,
  description TEXT NOT NULL,
  status ENUM('new', 'contacted', 'qualified', 'proposal', 'won', 'lost') NOT NULL DEFAULT 'new',
  assigned_to VARCHAR(64) NULL,
  converted_client_id INT UNSIGNED NULL,
  converted_project_id INT UNSIGNED NULL,
  submission_hash VARCHAR(64) NULL,
  source VARCHAR(60) NOT NULL DEFAULT 'website',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_leads_status (status),
  INDEX idx_leads_assigned (assigned_to),
  INDEX idx_leads_hash (submission_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS internal_projects (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  client_id INT UNSIGNED NOT NULL,
  name VARCHAR(191) NOT NULL,
  service_category VARCHAR(120) NULL,
  status ENUM('planning', 'in_progress', 'review', 'completed', 'on_hold') NOT NULL DEFAULT 'planning',
  progress_percent TINYINT UNSIGNED NOT NULL DEFAULT 0,
  manager_id VARCHAR(64) NULL,
  start_date DATE NULL,
  due_date DATE NULL,
  budget VARCHAR(120) NULL,
  summary TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_internal_projects_client (client_id),
  INDEX idx_internal_projects_status (status),
  CONSTRAINT fk_internal_projects_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tasks (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id INT UNSIGNED NOT NULL,
  title VARCHAR(191) NOT NULL,
  description TEXT NULL,
  assigned_to VARCHAR(64) NULL,
  status ENUM('todo', 'in_progress', 'review', 'done') NOT NULL DEFAULT 'todo',
  priority ENUM('low', 'medium', 'high', 'urgent') NOT NULL DEFAULT 'medium',
  due_date DATE NULL,
  created_by VARCHAR(64) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_tasks_project (project_id),
  INDEX idx_tasks_assignee (assigned_to),
  INDEX idx_tasks_status (status),
  CONSTRAINT fk_tasks_project FOREIGN KEY (project_id) REFERENCES internal_projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS daily_updates (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id INT UNSIGNED NOT NULL,
  author_id VARCHAR(64) NOT NULL,
  title VARCHAR(191) NOT NULL,
  body TEXT NOT NULL,
  work_date DATE NOT NULL,
  approval_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  reviewed_by VARCHAR(64) NULL,
  reviewed_at DATETIME NULL,
  visible_to_client TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_updates_project (project_id),
  INDEX idx_updates_author (author_id),
  INDEX idx_updates_approval (approval_status),
  CONSTRAINT fk_updates_project FOREIGN KEY (project_id) REFERENCES internal_projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS documents (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id INT UNSIGNED NOT NULL,
  client_id INT UNSIGNED NOT NULL,
  title VARCHAR(191) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'deliverable',
  file_url VARCHAR(500) NOT NULL,
  mime_type VARCHAR(120) NULL,
  file_size_bytes BIGINT UNSIGNED NULL,
  uploaded_by VARCHAR(64) NULL,
  is_client_visible TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_documents_project (project_id),
  INDEX idx_documents_client (client_id),
  CONSTRAINT fk_documents_project FOREIGN KEY (project_id) REFERENCES internal_projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_documents_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  title VARCHAR(191) NOT NULL,
  body TEXT NOT NULL,
  link_url VARCHAR(500) NULL,
  type VARCHAR(60) NOT NULL DEFAULT 'info',
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notifications_user (user_id, is_read),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS activity_logs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  actor_id VARCHAR(64) NULL,
  actor_role VARCHAR(40) NULL,
  action VARCHAR(120) NOT NULL,
  entity_type VARCHAR(80) NOT NULL,
  entity_id VARCHAR(64) NULL,
  metadata JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_activity_entity (entity_type, entity_id),
  INDEX idx_activity_actor (actor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
