# LEGACY_CLEANUP_REPORT.md

## Summary
- **Branch:** `chore/legacy-stack-cleanup` (isolated local branch created from `feat/vmakitec-3.0`)
- **Active Application:** Next.js 15 App Router inside `web/`
- **Recovery Backup:** `C:\Multhazim--backup\vmakitec-legacy-backup-20261222` (32 legacy source items backed up prior to removal)
- **Original Project Size:** `965.70 MB`
- **Final Project Size:** `728.43 MB`
- **Total Storage Saved:** **`237.27 MB`**

## Removed Directories & Files (Confirmed Obsolete Laravel / PHP / Inertia / Vite)
- **Directories Removed (14):** `api/`, `app/`, `bootstrap/`, `config/`, `dist/`, `node_modules/` (legacy root), `public/` (legacy root), `resources/` (including untracked `cube-theme-kit` — preserved in backup), `routes/`, `scratch/`, `storage/`, `tests/` (legacy PHPUnit), `vendor/` (Composer), `cube-theme-kit/`
- **Files Removed (16):** `artisan`, `composer.json`, `composer.lock`, `hash.txt`, `hash_argon.txt`, `jsconfig.json`, `legacy_index.php`, `package-lock.json` (legacy root), `phpunit.xml`, `postcss.config.js`, `tailwind.config.js`, `vite.config.js`, `.editorconfig`, `.gitattributes`, `.npmrc`, `.phpunit.result.cache`

## Updated Root Configuration Files
- `package.json` — Replaced legacy Vite / Inertia / `scratch/build_sqlite.cjs` scripts with delegation scripts pointing to `web/` (`dev`, `build`, `start`, `typecheck`, `db:migrate*`, `db:import-laravel*`, `test:e2e`).
- `vercel.json` — Replaced obsolete `vercel-php@0.7.3` runtime and PHP routes with clean Next.js deployment configuration targeting `web/`.
- `README.md` — Updated for the Next.js 15 + MySQL + Better Auth architecture.

## Dependencies Removed vs Retained
- **Removed (root legacy stack):** Laravel framework & `vendor/` (`65.10 MB`), `@inertiajs/react`, `laravel-vite-plugin`, `@vitejs/plugin-react`, obsolete root `node_modules/` (`167.99 MB`), Vite/Tailwind v3 root configs.
- **Retained (`web/package.json`):** `next`, `react`, `react-dom`, `typescript`, `tailwindcss` v4, `better-auth`, `mysql2`, `nodemailer`, `zod`, `lucide-react`, `gsap`, `motion`, `@playwright/test`.

## Protected & Retained Legacy Files
| Path | Reason Retained |
|---|---|
| `web/` | Entire active Next.js 15 application, components, assets (`public/images/`, `public/projects/`), migrations, APIs, tests |
| `database/` | Contains `database.sqlite`, `certs/mysql-ca.pem`, and migration history needed by `npm run db:import-laravel` until live MySQL import is finalized |
| `docs/` | Contains original `PROJECT_AUDIT.md` historical reference |
| `.env`, `.env.local`, `.env.example`, `.gitignore` | Local environment config & secret hygiene (never committed) |
| `.vercel/`, `.vscode/`, `.git/` | Project metadata & Git history |

## Regression Verification Results
| Check | Result |
|---|---|
| `npm run typecheck` | Passed (0 errors) |
| `npm run db:migrate:dry` | Passed (`001_initial_schema.sql`, `sha256:1d7202268c79b1e4`, 14,006 bytes) |
| `npm run db:import-laravel:dry` | Passed — reconciled `{ services: 6, projects: 0, leads: 4, testimonials: 0, users: 1 }` from `database/database.sqlite` |
| `npm run build` | Passed — zero warnings, compiled in 4.2s, 26/26 routes generated |
| HTTP Smoke Test (`localhost:3000`) | Passed — all public routes & all 7 case studies `200`, `/portfolio/invalid-slug` `404`, `/dashboard` `307` → `/sign-in`, `/api/health`, `/sitemap.xml`, `/robots.txt` `200` |

## Remaining Issues / Notes
- Dangling legacy symlink `public/storage` skipped safely during backup copy (contained no files).
- Live MySQL database & SMTP credentials remain pending local configuration in `web/.env.local`.
- Automated Playwright browser suite (`npm run test:e2e`) requires Chromium installation once via `npx --prefix web playwright install chromium`.

## Recovery Instructions
1. **Restore via Git:** Switch back to the pre-cleanup branch (`git checkout feat/vmakitec-3.0`) or original Laravel branch (`git checkout main`).
2. **Restore from External Backup:** Copy any needed legacy file or directory from `C:\Multhazim--backup\vmakitec-legacy-backup-20261222`.
3. **Never delete** `C:\Multhazim--backup\vmakitec-legacy-backup-20261222` until after production MySQL migration and final sign-off.
