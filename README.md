# Pune AI Events

Every AI event in Pune, in one calendar — with reminders and personal notes.
Built with Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, and
Prisma + PostgreSQL.

This README is updated as each build phase lands. Right now it covers
**Phase 1**: project setup, the database schema, seed data, and the public
events list/detail pages.

## Prerequisites

- Node.js 20+
- A PostgreSQL database — a free [Supabase](https://supabase.com) or
  [Neon](https://neon.tech) project works well for development.

## 1. Install dependencies

```bash
npm install
```

## 2. Configure environment variables

Copy the template and fill in the values:

```bash
cp .env.example .env
```

At minimum for Phase 1, set `DATABASE_URL` to your Postgres connection
string (from Supabase/Neon). The other required variables
(`NEXTAUTH_SECRET`, `CRON_SECRET`, VAPID keys, etc.) are used by later
phases (auth, reminders, push notifications) and can stay blank for now.

## 3. Run migrations and seed sample data

```bash
npx prisma migrate dev --name init
npx prisma db seed
```

This creates the schema (see `prisma/schema.prisma`) and inserts ~10
realistic sample Pune AI events (`prisma/seed.ts`).

## 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Browse to `/events`
for the full list, and click any event for its detail page.

## Project structure (so far)

- `prisma/schema.prisma` — full data model (events, users, notes, reminders,
  etc. — most models are defined ahead of the phases that use them).
- `prisma/seed.ts` — sample event data.
- `src/lib/prisma.ts` — shared Prisma client (uses the `pg` driver adapter,
  required by Prisma 7).
- `src/lib/events.ts` — data access functions for events.
- `src/lib/format-date.ts` — IST date/time formatting helpers.
- `src/app/events/page.tsx` — events list page.
- `src/app/events/[slug]/page.tsx` — event detail page (with schema.org
  JSON-LD and Open Graph metadata).

## Notes on tooling choices

- **Prisma 7** (not the 8 release candidate that `npx prisma init` installs
  by default) — stable, but its client requires a driver adapter
  (`@prisma/adapter-pg`) instead of a bare `DATABASE_URL` in the schema file.
- **shadcn/ui** was initialized with the "Nova" preset, which uses
  [Base UI](https://base-ui.com) primitives rather than Radix. Its `Button`
  uses a `render` prop for polymorphism instead of `asChild`.

## Coming up

Auth, the built-in calendar, source adapters/ingestion, notes, reminders,
and the admin review queue will follow in later phases per the project
spec.

Email: `phase2-test@example.com`
Password: `testpass123`
