# VMAKITEC

Design & Technology Studio platform built with **Next.js 15 App Router**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **MySQL (`mysql2`)**, **Better Auth**, **Nodemailer**, and **GSAP ScrollTrigger**.

The active application resides inside [`web/`](./web). Legacy Laravel, PHP, Inertia.js, and Vite artifacts were safely removed after creating an external recovery backup. See [`LEGACY_CLEANUP_REPORT.md`](./LEGACY_CLEANUP_REPORT.md) for details.

## Quick Start

```bash
cd web
cp .env.example .env.local   # Configure local MySQL & Better Auth secret
npm install
npm run db:migrate:dry       # Preview schema migration
npm run db:migrate           # Apply MySQL schema
npm run dev                  # Start dev server on http://localhost:3000
```

## Root Convenience Scripts

- `npm run dev` — Start Next.js dev server (`web/`)
- `npm run build` — Production build (`web/`)
- `npm run start` — Production server (`web/`)
- `npm run typecheck` — TypeScript check (`web/`)
- `npm run db:migrate:dry` — Safe migration dry-run
- `npm run db:import-laravel:dry` — Reconcile legacy SQLite counts (`database/database.sqlite`)
