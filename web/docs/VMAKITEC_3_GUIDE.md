# VMAKITEC 3.0 — Architecture, Migration & Deployment Guide

## 1. Branch & Preservation
- Implemented on isolated local branch **`feat/vmakitec-3.0`** inside `web/`.
- Existing Laravel 11 + Inertia/React application in the repository root is **completely preserved and untouched**.
- Untracked `resources/js/cube-theme-kit/` is **preserved**.
- The reference `CUBE-Hosur-Water` project was **never modified**.
- Nothing has been pushed or deployed.

## 2. Technology Stack
- **Frontend:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Lucide React, GSAP + ScrollTrigger, Motion
- **Backend:** Next.js Route Handlers, Node.js, TypeScript, Zod validation
- **Database:** MySQL via `mysql2` connection pool (`database/migrations/001_initial_schema.sql`)
- **Authentication:** Better Auth with strictly database-backed sessions (`cookieCache: false`) and four roles (`owner`, `project_manager`, `employee`, `client`)
- **Email:** Nodemailer + SMTP (`MAIL_DRY_RUN=true` default in development so zero real emails are sent during testing)
- **Testing:** Playwright (`desktop-1440` & `mobile-390`), TypeScript typechecking, production build

## 3. Design System Tokens
Defined in `web/src/app/globals.css`:
- `--paper: #F8F7F2`
- `--ink: #171815`
- `--orange: #E94B12` (accessible dark variant `--orange-accessible: #C43B0B`)
- `--warm-grey: #EAE8E2`
- `--secondary: #62635E`
- `--divider: #D4D3CD`
- `--dark: #101110`
- `--white: #FFFFFF`
- Typography: **Manrope** (primary) + **IBM Plex Mono** (metadata & labels)
- Subtle static SVG paper grain overlay (~2.5% opacity), respecting `prefers-reduced-motion`.

## 4. Database Schema & Safe Migration
Version-controlled SQL schema: `web/database/migrations/001_initial_schema.sql`

Includes:
- Auth & RBAC: `user`, `session`, `account`, `verification`, `invitations`
- Public CMS: `services`, `portfolio_projects`, `team_members`, `testimonials`, `site_settings`
- Operations CRM: `clients`, `leads`, `internal_projects`, `tasks`, `daily_updates`, `documents`, `notifications`, `activity_logs`

### Commands
```bash
cd web
cp .env.example .env.local   # fill in isolated local MySQL credentials

npm run db:migrate:dry       # inspect migrations without writing
npm run db:migrate           # create database & apply schema safely

npm run db:import-laravel:dry # reconcile source counts from ../database/database.sqlite
npm run db:import-laravel     # idempotent import into MySQL inside a transaction
```

### Legacy Data Reconciliation (verified dry-run)
- `services`: 6 records (starting prices preserved: ₹12,999–₹14,999)
- `leads`: 4 records
- `projects`: 0 records
- `testimonials`: 0 records
- `users`: 1 record

## 5. Rollback Procedure
- Because VMAKITEC 3.0 lives exclusively on branch `feat/vmakitec-3.0` inside `web/`, rolling back to the existing Laravel application requires zero destructive steps:
  ```bash
  git checkout main
  ```
- For MySQL rollback, restore from your pre-migration dump:
  ```bash
  mysqldump -u <user> -p vmakitec_v3_dev > backup_before_migration.sql
  mysql -u <user> -p vmakitec_v3_dev < backup_before_migration.sql
  ```

## 6. Hosting Compatibility & Pending Requirements
- **Vercel / Node.js Hosting:** Next.js 15 App Router with Route Handlers deploys natively on Vercel, Railway, Render, or any Node.js 20+ host. Set `Root Directory` to `web`.
- **MySQL Host:** Requires a persistent MySQL 8.x instance (e.g., managed cloud MySQL with SSL enabled via `DB_SSL=true`).
- **Pending before production launch:**
  1. Provision isolated MySQL database and set `DB_*` & `BETTER_AUTH_SECRET` in `.env.local` / hosting env.
  2. Configure SMTP credentials and switch `MAIL_DRY_RUN=false` when ready to send real notifications.
  3. Upload approved high-resolution screenshots/showreel media for Archviz, YAS Kitchen, and Flying India via the CMS or `web/public/images/`.
  4. Review and approve any real client testimonials before publishing (section remains intentionally hidden when none are approved).
