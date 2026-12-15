# Pune AI Gazette (Pune AI Events)

Every AI event in Pune, in one calendar — with reminders and personal notes.
Built with Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui (Base UI
primitives), and Prisma 7 + PostgreSQL.

All 7 planned build phases have landed, plus an editorial redesign on top.
See [Project status](#project-status) below for what each phase covers.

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

| Variable | Required for | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Everything | Postgres connection string (Supabase/Neon). |
| `NEXTAUTH_URL`, `NEXTAUTH_SECRET` | Auth | `NEXTAUTH_SECRET`: `openssl rand -base64 32`. |
| `APP_BASE_URL` | Links in emails/notifications | |
| `CRON_SECRET` | `/api/cron/ingest` | Bearer token the scheduled job must send. |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_SUBJECT` | Web push notifications | |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Password reset / notification emails | |
| `CLASSIFIER` | Event ingestion | `keywords` (default), `ollama`, or `claude` — see below. |
| `OLLAMA_URL`, `OLLAMA_MODEL` | Ingestion classifier | Only used when `CLASSIFIER=ollama`. |
| `ANTHROPIC_API_KEY` | Ingestion classifier | Only used when `CLASSIFIER=claude`. |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET` | Telegram reminders | Optional. |
| `GITHUB_ID`, `GITHUB_SECRET` | GitHub OAuth login | Optional. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` | Optional storage/integration | Optional. |

Everything except `DATABASE_URL` can stay blank for local development; each
feature degrades gracefully (e.g. push buttons hide themselves, Telegram
linking is skipped) when its variables are missing.

## 3. Run migrations and seed sample data

```bash
npx prisma migrate dev --name init
SEED_CONFIRM=yes-seed-fake-demo-data npx prisma db seed
```

This creates the schema (see `prisma/schema.prisma`) and inserts ~10
**fabricated** sample Pune AI events (`prisma/seed.ts`) — fake speakers,
placeholder images, invented venues. The seed script refuses to run unless
`SEED_CONFIRM=yes-seed-fake-demo-data` is set, since this project uses a
single hosted `DATABASE_URL` for both local work and the deployed app, and
`prisma migrate dev` would otherwise auto-seed whichever database that
points at. Only set that variable against a local/dev database, never
against the deployed one.

## 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To test signed-in features locally, sign up for your own account at `/signup` —
don't commit a real test account's credentials here, since this file is public.

## Project status

Everything below is implemented and live on `main`:

- **Phase 1 — Core listing**: Prisma schema, seed data, public `/events`
  list and `/events/[slug]` detail pages (schema.org JSON-LD + Open Graph).
- **Phase 2 — Accounts & calendar**: NextAuth email/password auth with
  password reset, the built-in `/calendar` (filters, personal events, clash
  detection).
- **Phase 3 — Ingestion**: source adapters (ICS / JSON-LD / HTML), a
  keyword (+ optional LLM) classifier, de-duplication by fingerprint, and
  scheduled ingestion. See [Where events come from](#where-events-come-from).
- **Phase 4 — Notes**: per-event notes, contacts, action items, and the
  `/notes` page.
- **Phase 5 — Calendar sync**: `.ics` export for individual events and a
  per-user personal calendar feed; ingestion cron moved from Vercel Hobby's
  daily-only limit to a GitHub Actions workflow.
- **Phase 6 — Notifications**: web push subscriptions, reminders, and an
  in-app notification center (`/notifications`).
- **Phase 7 — Admin & discovery**: `/submit` event submission form,
  `/admin/review` moderation queue, `/admin/dashboard`, and a `/map` view.
- **Hardening**: closed a password-reset token leak and a cron fail-open
  bug; unreviewed/unapproved events are hidden from public pages; closed a
  JSON-LD XSS vector in event descriptions.
- **Editorial redesign ("Pune AI Gazette")**: site-wide visual redesign
  (serif/mono type, warm paper palette, masthead header), the calendar
  rebuilt as a day-grouped agenda with a mini month index and margin notes,
  and navigation UX fixes (responsive mobile menu, icon-only notification
  controls).

## Where events come from

Nothing in the UI fetches events live — pages only read already-ingested
rows from Postgres via `src/lib/events.ts`. Getting events into that table
is a separate, scheduled pipeline:

1. **`src/lib/ingestion/sources.ts`** — the list of real external feeds to
   poll: public Meetup group `.ics` calendar exports, plus pages that embed
   schema.org `Event` JSON-LD. Currently configured:
   - Meetup groups (ICS): Pune AI Group, Women in ML & DS Pune, OpenSearch
     Pune, Pune User Group, GDG Pune, Pune AI & Data Science Community
     (`ai-pnq`), MLOps Network Pune Chapter, Calyon AI, Pune New Technology
     Meetup Group, Pune GPU Community.
   - JSON-LD page: AI Tinkerers Pune.
   - Every URL is periodically worth re-verifying — Meetup group slugs do
     get renamed/retired, and organizer pages change their rendering
     (e.g. GDG Pune's own community page dropped server-rendered JSON-LD,
     so it's now sourced via its Meetup group instead).
2. **`src/lib/ingestion/adapters/`** — `ics.ts`, `json-ld.ts`, `html.ts`
   parse each source's response into a common `RawEvent` shape.
3. **`src/lib/ingestion/classifier.ts`** (+ `llm-classifier.ts`) — scores
   each event for AI-relevance by keyword match, optionally escalating
   ambiguous cases (confidence between 0 and 0.6) to an LLM (Ollama or
   Claude, per `CLASSIFIER`) for a second opinion. Events that aren't
   AI-related are skipped — so it's safe to add broader Pune tech-community
   sources alongside AI-specific ones.
4. **`src/lib/ingestion/fingerprint.ts`** + **`upsert-event.ts`** — dedupes
   by a stable fingerprint so the same event seen across feeds, or re-fetched
   on a later run, doesn't create duplicate rows; existing events are
   updated in place and tracked users are notified of changes.
5. **`src/app/api/cron/ingest/route.ts`** — a `GET` endpoint guarded by
   `CRON_SECRET`, invoked on a schedule (GitHub Actions, per Phase 5) to run
   the pipeline above.

To add a source: add an entry to `SOURCES` in `sources.ts` with a verified
live URL, matching one of the three adapter types.

## Project structure

- `prisma/schema.prisma` — full data model (events, users, notes, reminders,
  notifications, push subscriptions, ingestion runs, etc.).
- `prisma/seed.ts` — sample event data for local development.
- `src/lib/prisma.ts` — shared Prisma client (uses the `pg` driver adapter,
  required by Prisma 7).
- `src/lib/events.ts`, `src/lib/calendar.ts`, `src/lib/calendar-events.ts` —
  event/calendar data access.
- `src/lib/ingestion/` — the ingestion pipeline (see above).
- `src/lib/notes.ts`, `src/lib/actions/action-items.ts` — notes & action
  items.
- `src/lib/notifications.ts`, `src/lib/push.ts`, `src/lib/reminders.ts`,
  `src/lib/telegram.ts` — notification channels.
- `src/lib/admin.ts` — admin review/moderation helpers.
- `src/app/events/`, `src/app/events/[slug]/` — public events list & detail.
- `src/app/calendar/` — the built-in calendar.
- `src/app/notes/`, `src/app/notifications/`, `src/app/settings/` —
  signed-in user pages.
- `src/app/submit/`, `src/app/admin/review/`, `src/app/admin/dashboard/`,
  `src/app/map/` — submission & admin/discovery pages.
- `src/app/api/cron/ingest/` — the scheduled ingestion endpoint.
- `src/components/site-nav.tsx` — global nav (responsive, with a
  dependency-free `<details>`-based mobile menu).

## Notes on tooling choices

- **Prisma 7** (not the 8 release candidate that `npx prisma init` installs
  by default) — stable, but its client requires a driver adapter
  (`@prisma/adapter-pg`) instead of a bare `DATABASE_URL` in the schema file.
- **shadcn/ui** was initialized with the "Nova" preset, which uses
  [Base UI](https://base-ui.com) primitives rather than Radix. Its `Button`
  uses a `render` prop for polymorphism instead of `asChild`.
