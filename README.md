# SPPDF web

> Webové stránky Spolku přátel pedagogické fakulty (SPPDF) při Pedagogické fakultě Masarykovy univerzity.

Website of SPPDF (Spolek přátel pedagogické fakulty), an association of students and teachers at the Faculty of Education, Masaryk University.

- Live site: https://sppdfmuni.cz
- Admin panel: https://sppdfmuni.cz/admin
- Hosting: [Vercel](https://vercel.com) (Hobby plan), uploads in Cloudflare R2, database on a Coolify-managed Postgres. See [Deployment](#deployment-vercel).

The project is a fork of the [Payload "website" template](https://github.com/payloadcms/payload/tree/main/templates/website). The public site is a custom set of Czech landing pages (`/`, `/aboutus`, `/calendar`) edited through Payload. Events are pulled automatically from the association's public Google Calendar and Facebook Page. The template's blog, pages, search, forms and redirects were removed in December 2026.

## Tech stack

| Area          | Technology                                                                           |
| ------------- | ------------------------------------------------------------------------------------ |
| CMS           | [Payload](https://payloadcms.com) 3.93 (admin panel, REST/GraphQL API, jobs queue)   |
| Framework     | Next.js 16 (App Router, Turbopack), React 19                                         |
| Database      | PostgreSQL via `@payloadcms/db-postgres`                                             |
| Styling       | Tailwind CSS 4                                                                       |
| Rich text     | Lexical (`@payloadcms/richtext-lexical`)                                             |
| Calendar sync | Google Calendar API v3 (`@googleapis/calendar`)                                      |
| Tests         | Vitest (integration), Playwright (e2e)                                               |

## Project structure

```
src/
├── app/
│   ├── (landing)/              # THE PUBLIC SITE
│   │   ├── layout.tsx          # SiteShell (fonts, nav, footer) + default metadata
│   │   ├── page.tsx            # /          hero, ribbon, event carousel, divisions
│   │   ├── aboutus/page.tsx    # /aboutus   team (TeamMembers collection)
│   │   ├── calendar/           # /calendar  month calendar (Events collection)
│   │   ├── _components/        # SiteShell, NotFoundContent, LandingHero, LandingNav, ...
│   │   └── landing.css
│   ├── (payload)/              # Payload admin (/admin) and API (/api/*)
│   └── global-not-found.tsx    # styled 404 for URLs that match no route
├── LandingPage/, AboutPage/, CalendarPage/, SiteSettings/   # globals (config + defaults)
├── collections/
│   ├── Events/                 # events shown on / and /calendar
│   ├── TeamMembers/            # people shown on /aboutus
│   ├── Media.ts                # uploads: Cloudflare R2 in production, public/media locally
│   └── Users/                  # admin accounts
├── jobs/
│   ├── syncGoogleCalendar.ts   # Google Calendar -> Events task
│   └── importFacebookEvents.ts # Facebook Page events -> Events task
├── payload.config.ts           # DB adapter, collections/globals, jobs, onInit deploy sync
└── payload-types.ts            # generated (npm run generate:types)
```

`AGENTS.md` contains general Payload coding guidelines for AI assistants. Its "Project Structure" section is generic and does not describe this repo.

## Local development

### Prerequisites

- **Node.js 22.23.4+ (or 24.22.1+).** Payload 3.93 requires it; `package.json` `engines` is `^22.23.4 || >=24.22.1`.
- **npm.** The committed lockfile is `package-lock.json`, so use `npm ci` / `npm install`. `.npmrc` sets `legacy-peer-deps=true`.
- **PostgreSQL 18 in Docker:** `docker compose up -d` starts it on port 54320 (`docker-compose.yml`), matching `DATABASE_URL` in `.env.example`.
  To work with real content, restore a production dump into it: `pg_restore --no-owner --no-privileges -d postgres://postgres@127.0.0.1:54320/sppdf <dump>`.

### First run

```bash
npm ci
docker compose up -d          # local Postgres
cp .env.example .env          # then fill in the values (see below)
npm run migrate               # create the tables (also runs automatically before `npm run build`)
npm run dev                   # http://localhost:3000
```

Open http://localhost:3000/admin and create the first admin user. The landing pages render with built-in fallback content until you fill in the **Landing Page** global and add events and team members.

Schema push is disabled (`push: false`), so `npm run dev` does **not** create tables. If you skip the migrate step, every page fails with `relation "..." does not exist`.

### Environment variables

| Variable                                                                                                                          | Required               | When                | Purpose                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                                                                                                                    | yes                    | build + runtime     | Postgres connection string. The build needs it as well, because `next build` prerenders the landing pages from the database. **Never point a local checkout at production:** `npm run build` migrates it, and the dev server's jobs cron processes its queue.                                                                                                                                                                                                                             |
| `PAYLOAD_SECRET`                                                                                                                  | yes                    | build + runtime     | Payload's secret for signing auth tokens. Use a long random string. Changing it logs everyone out.                                                                                                                                                                                                                                                       |
| `NEXT_PUBLIC_SERVER_URL`                                                                                                          | yes (prod)             | **build** + runtime | Public base URL with no trailing slash, e.g. `https://sppdfmuni.cz`. Used for CORS, absolute URLs (SEO/OG, media) and `robots.txt`/`sitemap.xml`, which `next-sitemap` generates in `postbuild`. `NEXT_PUBLIC_*` values are inlined at build time. Server code falls back to `http://localhost:3000` and the sitemap to `https://example.com`. |
| `FACEBOOK_PAGE_ID`, `FACEBOOK_PAGE_TOKEN` | optional | runtime | Facebook Page whose public Events are imported, and a never-expiring Page access token for it. Without them the [Facebook import](#facebook-events-import) skips quietly. |
| `GOOGLE_API_KEY`                                                                                                                  | yes, for calendar sync | runtime             | Google API key with the Google Calendar API enabled. Without it every sync run throws. The rest of the site works without it.                                                                                                                                                                                                                            |
| `CRON_SECRET` | yes (Vercel) | runtime | Lets external callers run the jobs endpoint with `Authorization: Bearer <CRON_SECRET>`. On Vercel the hourly cron-job.org call and the daily Vercel cron send it, so jobs never run without it. If unset, only logged-in admin users can call `/api/payload-jobs/run`. Local dev doesn't need it. |
| `MEDIA_STORAGE` | yes (Vercel) | build + runtime | `r2` stores uploads in the Cloudflare R2 bucket below. Unset (local dev, CI), uploads go to `public/media` on disk. |
| `R2_ENDPOINT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | with `MEDIA_STORAGE=r2` | build + runtime | R2's S3 endpoint (`https://<account id>.r2.cloudflarestorage.com`), the bucket name, and an R2 API token's key pair with Object Read & Write on that bucket only. |
| `DEPLOYMENT_ID`                                                                                                                   | optional               | runtime             | Overrides the deployment identity used for the [once-per-deployment calendar sync](#once-per-deployment-sync). Change it to force a sync on the next boot.                                                                                                                                                                                               |
| `SOURCE_COMMIT`, `VERCEL_GIT_COMMIT_SHA`, `COOLIFY_CONTAINER_NAME`, `HOSTNAME` | set by platform | runtime | Fallback deployment identities after `DEPLOYMENT_ID`. Vercel sets `VERCEL_GIT_COMMIT_SHA`. Don't set these by hand. |
| `VERCEL`, `VERCEL_PROJECT_PRODUCTION_URL`, `RAILWAY_GIT_COMMIT_SHA`, `RENDER_GIT_COMMIT`, `HEROKU_RELEASE_VERSION` | set by platform | runtime | `VERCEL` turns off the in-process jobs cron (`isServerless()`). `VERCEL_PROJECT_PRODUCTION_URL` is the fallback when `NEXT_PUBLIC_SERVER_URL` is unset. The rest are other platforms' deployment identities. |
| `CI`                                                                                                                              | optional               | tests               | Playwright: retries, a single worker, and `forbidOnly`.                                                                                                                                                                                                                                                                                                  |

## Database & migrations

The Postgres adapter in `src/payload.config.ts` is configured with:

```ts
postgresAdapter({
  pool: { connectionString: process.env.DATABASE_URL },
  push: false, // never auto-sync the schema
  migrationDir: './migrations',
})
```

Migrations live in `migrations/`:

- `20261112_202435_baseline` is the schema as of commit `9bd4d75` (Payload 3.79.1), before the repo had migrations. It **skips itself** if the `users` table already exists (databases created earlier with `push`, such as production) and is only recorded as run. A fresh database gets the full schema from it.
- `20261112_204942_release_content_and_payload_3_93` adds the editable-content globals and fields and the `users.reset_password_requested_at` column that Payload 3.90+ needs. All changes are additive.

**Migrations run automatically before every build.** `npm run build` triggers the `prebuild` script, which runs `npm run migrate` (`scripts/migrate.ts`). The build prerenders pages from the database, so the schema must be current first. The script never waits for input. If the database contains a dev-mode push marker (a `payload_migrations` row with `batch = -1`), plain `payload migrate` would wait for a yes/no answer and hang the deploy, so the script stops with an error instead. Check the schema, run `DELETE FROM payload_migrations WHERE batch = -1;`, and build again.

Any change to collections, globals or fields (including adding or removing a field) changes the DB schema. Handle it like this:

1. Change the config in `src/`.
2. `npm run generate:types` to refresh `src/payload-types.ts`.
3. `npm run migrate:create <short-name>`. This writes `migrations/<timestamp>_<name>.ts` and a `.json` schema snapshot, and updates `migrations/index.ts`. Review the generated SQL.
4. `npm run migrate` to apply it locally. Use `npm run migrate:status` to check.
5. Commit the migration files together with the config change. The next deploy applies them before building.

Other commands: `migrate:down`, `migrate:fresh` (drops everything, local only), via `npm run payload <command>`.

## Editing content

Log in at `/admin`. Every logged-in user has full rights; there are no roles. No email adapter is configured, so emails such as password resets are only written to the server log.

The admin is in Czech (each user can switch to English in their account settings). The sidebar is grouped like this; a short editing guide is also shown on the admin dashboard.

| Part of the site                                                 | Where to edit                                                                                      |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Hero, ribbon, event-carousel texts, "divisions" cards on `/`     | Obsah webu → **Hlavní stránka** (tabs Úvodní blok, Běžící pás, Kalendář akcí, Sekce spolku)        |
| Menu and footer on all pages                                     | Hlavní stránka → tabs **Menu** and **Patička** (`{rok}` in the copyright becomes the current year) |
| `/aboutus` texts (intro, what we do, history, team heading, CTA) | Obsah webu → **Stránka O nás**                                                                     |
| Team on `/aboutus`                                               | Obsah webu → **Členové týmu**                                                                      |
| `/calendar` texts and default registration link                  | Obsah webu → **Stránka Kalendář**                                                                  |
| Events (carousel on `/`, `/calendar`)                            | Kalendář → **Akce** (published only; optional registration link per event)                         |
| Images                                                           | Obsah webu → **Obrázky a soubory**                                                                 |
| Site name, logo, favicon, default SEO/share image, 404 texts     | Nastavení → **Nastavení webu**                                                                     |
| Page title, description and share image per page                 | tab **SEO a sdílení** in each page global                                                          |
| Users                                                            | Nastavení → **Uživatelé**                                                                          |

Notes:

- Events have drafts, autosave and scheduled publishing. Only **published** events are shown.
- Events created by the calendar sync have a read-only `googleCalendarEventId`. The next sync overwrites their title, date, time, location and description and publishes them again. Edit them in Google Calendar instead.
- Saving any page global, team member or image refreshes the affected pages immediately. `/` and `/calendar` also re-render at most every 5 minutes. See [Troubleshooting](#troubleshooting).

## Google Calendar sync

`src/jobs/syncGoogleCalendar.ts` registers the Payload task `syncGoogleCalendar`, which works like this:

1. It reads all upcoming events (`timeMin = now`, recurring events expanded, all result pages) from the calendar `sppdfmuni@gmail.com`. The calendar ID is hardcoded. Authentication uses `GOOGLE_API_KEY` only, so **the calendar must be public** ("Make available to public → See all event details").
2. It skips events whose description contains `internal` (case-insensitive).
3. It matches existing CMS events by `googleCalendarEventId`, updates them or creates new ones, and always sets them to **published**. The slug is the title plus the Google event ID, so recurring events with the same title don't collide. A failure on one event is logged and the sync continues.
4. Upcoming synced events that no longer appear in Google (deleted or cancelled) are **unpublished**, not deleted. Past events are left as they are.
5. **Google Calendar is the backup source.** Events that are also on Facebook (`facebookEventId` set) belong to the [Facebook import](#facebook-events-import): the sync neither updates nor unpublishes them. A new Google event that matches a Facebook-only event (same day, similar title or same start time) is linked to it instead of being added again. When the Facebook token stops working, Google Calendar keeps adding new events on its own.
6. It stores the start time as `HH:MM` in `Europe/Prague`. A duration string is computed from the end time.
7. It writes with revalidation disabled, because `revalidatePath()` throws outside a request (the job runs from the jobs runner, not a page request). `/` and `/calendar` instead use time-based revalidation (`export const revalidate = 300`), so synced events appear within about 5 minutes.

### Schedule

These settings live in `jobs` in `src/payload.config.ts`:

- `schedule: [{ cron: '0 * * * *', queue: 'default' }]` queues a sync every hour.
- **On Vercel (production)** there is no long-running process, so `autoRun` is off (`isServerless()` in `src/utilities/isServerless.ts` checks `VERCEL`). A job on [cron-job.org](https://cron-job.org) (the association's account) calls `GET /api/payload-jobs/run?queue=default` with `Authorization: Bearer <CRON_SECRET>` every hour at :35. That endpoint queues due schedules and then runs the queue, so one call covers the Google sync (due at :00), the Facebook import (due at :30) and scheduled event publishing, which is therefore accurate to the hour. Run it on demand with **Test run** in cron-job.org.
- Vercel's own cron (`crons` in `vercel.json`) makes the same call once a day, the most the Hobby plan allows, so the sync keeps going daily if cron-job.org stops.
- **On a long-running server** (local dev, `npm start`), `autoRun: [{ cron: '*/5 * * * *', queue: 'default' }]` makes the server check the `default` queue every 5 minutes, queue scheduled jobs and run them. Payload only starts this cron when it is initialised with `cron: true`. `src/instrumentation.ts` does that when the server boots; otherwise it would only start on the first `/api` or `/admin` request, and a site that only gets public visitors would never sync.
- `src/instrumentation.ts` also sets `TZ=Europe/Prague` unless `TZ` is already set to another zone (Vercel reserves `TZ` and runs functions in UTC, which counts as unset), so server-rendered dates match visitors' browsers.
- Failed runs retry 2× with exponential backoff (60 s). Completed jobs are deleted (`deleteJobOnComplete`).

### Once-per-deployment sync

`onInit` in `src/payload.config.ts` runs one sync when the app boots with a deployment identity it has not seen before. The identity is the first non-empty value of `DEPLOYMENT_ID`, `SOURCE_COMMIT`, `VERCEL_GIT_COMMIT_SHA`, `RAILWAY_GIT_COMMIT_SHA`, `RENDER_GIT_COMMIT`, `HEROKU_RELEASE_VERSION`, `COOLIFY_CONTAINER_NAME` or `HOSTNAME`. `HOSTNAME` is ignored when it is `0.0.0.0` or `localhost`. The identity is stored in Payload's KV store under `jobs:syncGoogleCalendar:lastDeployment`, and a sync is queued on the `default` queue. The next jobs run picks it up (on Vercel the hourly cron-job.org call, locally the autoRun cron within 5 minutes), with the task's normal retries, so startup isn't blocked. It is skipped during `next build` and in `scripts/migrate.ts`. If no identity is found, a warning is logged and the sync is skipped.

On Vercel each release has a new `VERCEL_GIT_COMMIT_SHA`, so each release syncs once, even though every function cold start runs `onInit`.

### Triggering a sync manually

- **On production:** set or change `DEPLOYMENT_ID` (e.g. `manual-2026-11-12`) in Vercel and redeploy. The sync is queued once and runs with the next hourly jobs run, or right away with **Test run** in cron-job.org.
- **From a shell with DB access** (locally, or with the production env loaded), create a throwaway script and run it with Payload's runner:
  ```ts
  // sync-calendar.ts (don't commit)
  import { getPayload } from 'payload'
  import config from '@payload-config'

  const payload = await getPayload({ config })
  await payload.jobs.queue({ task: 'syncGoogleCalendar', input: {} })
  console.log(await payload.jobs.run({ limit: 1 }))
  process.exit(0)
  ```
  ```bash
  npm run payload run ./sync-calendar.ts
  ```
- `GET /api/payload-jobs/run?queue=default` with `Authorization: Bearer $CRON_SECRET` (or an admin session) only runs jobs that are **already queued** or scheduled jobs that are due. It does not start a new sync on its own.

After a sync, the public pages still need to be re-rendered. See [Troubleshooting](#troubleshooting).

## Facebook events import

`src/jobs/importFacebookEvents.ts` registers the task `importFacebookEvents`. It runs hourly at half past (after the Google Calendar sync) and reads the upcoming public **Events** of the Facebook Page `FACEBOOK_PAGE_ID` through the Graph API (`/{page-id}/events`). Posts are not imported, only real Facebook Events.

- A new Facebook Event becomes a published website event: name, start (time in `Europe/Prague`), duration, place, description and a registration link (the event's ticket link, or the Facebook event page). A repeating event becomes one website event per date.
- **Facebook is the primary source.** If the same event is already on the website from Google Calendar (same Prague day, and a similar title or the same start time), it is **not duplicated**: Facebook takes it over and sets its title, date, time, place, description, cover photo and registration link (the last two only if an editor hasn't set their own). Google Calendar then leaves it alone. This also works later: when a Facebook event's date is fixed so that it matches, the copy the import created earlier is merged.
- On later runs, events are updated from Facebook, except a registration link or picture an editor has set. Events cancelled or deleted on Facebook are unpublished, but only after a successful read: a broken token changes nothing.
- Without `FACEBOOK_PAGE_ID` and `FACEBOOK_PAGE_TOKEN` the task does nothing.

**Token.** A Page admin creates a Meta app (use case "Manage everything on your Page", left in Development mode, no App Review), generates a user token with `pages_show_list`, `pages_read_engagement` and `pages_read_user_content` in Graph API Explorer, exchanges it for a long-lived user token (`fb_exchange_token`) and reads the Page token from `/me/accounts` (for the SPPDF Page that list is empty: take the Page ID from the token's `granular_scopes` in the debugger and call `GET /{page-id}?fields=access_token`). That Page token does not expire, but it stops working if the admin changes their password, loses the Page role or removes the app. Meta also reports a data-access expiry 90 days after the token was generated (`data_access_expires_at` in the Access Token Debugger); whether it applies to Page events is not documented. The import then fails with `Facebook Graph API error 190` in the logs; generate a new token the same way.

## Deployment (Vercel)

Production runs on Vercel's **Hobby plan**, which is free for non-commercial use. Pages and the Payload API run as Vercel Functions in Frankfurt (`regions` in `vercel.json`), uploads live in Cloudflare R2, and the database is the Postgres on Coolify, reached over its public port with SSL.

- **Releases.** Vercel builds only the **`production`** branch (`git.deploymentEnabled` in `vercel.json`). Merges to `main` don't deploy, and there are no preview deployments, which would otherwise run the migrations against production. To release, fast-forward it: `git push origin main:production`. Deploys are free.
- **Limits.** Hobby includes 1M function invocations, 4 hours of active CPU and 100 GB of transfer a month, far above the site's traffic. When a limit runs out, Vercel pauses the project instead of billing. Functions time out after 300 s, and request bodies are capped at 4.5 MB, so larger files can't be uploaded.
- **Build.** Vercel runs `npm run build`, which runs pending migrations first (`prebuild`) and generates the sitemap and robots.txt from `NEXT_PUBLIC_SERVER_URL` afterwards (`postbuild`), so the build needs the database. Keep migrations additive: the old deployment keeps serving while the new one builds.
- **Variables.** Vercel → Settings → Environment Variables, Production environment: `DATABASE_URL` (with `sslmode=no-verify`, because Coolify's certificate is self-signed), `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `CRON_SECRET`, `MEDIA_STORAGE=r2`, the `R2_*` variables, `GOOGLE_API_KEY`, `FACEBOOK_PAGE_ID`, `FACEBOOK_PAGE_TOKEN`. A changed value only takes effect after a redeploy.
- **Uploads.** `@payloadcms/storage-s3` stores them in a private R2 bucket (Standard storage), and Payload still serves them at `/api/media/file/<filename>`. The `s-maxage` set in `src/collections/Media.ts` lets Vercel's CDN keep each file for a day, so repeat requests reach neither the function nor R2. R2's free tier (10 GB, 1M writes and 10M reads a month) is far above the site's use, but R2 has no spending cap, so `src/hooks/limitMediaUploads.ts` refuses uploads past 5 GB stored or 20,000 file writes a month (counted in Payload's KV store). Reads need no limit: Vercel Hobby pauses the site long before R2's free reads run out. A budget alert in Cloudflare → Billing also sends an email at the first cent.
- **Jobs.** See [Schedule](#schedule).
- **Security headers.** `next.config.js` sets HSTS, `X-Content-Type-Options`, `Referrer-Policy` and `X-Frame-Options: SAMEORIGIN` (not `DENY`, because the admin's live preview frames the site), and turns off `x-powered-by`.
- **Logs.** Vercel → Logs. Filter by the path `/api/payload-jobs/run` to see the jobs runs.

## Scripts

Run with `npm run <script>`.

| Script                                | What it does                                                                                          |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `dev`                                 | Next.js dev server on :3000                                                                           |
| `build`                               | Production build (4 GB heap); `postbuild` runs `next-sitemap`                                         |
| `start`                               | Serve the production build                                                                            |
| `lint` / `lint:fix`                   | ESLint on `src` (flat config from `eslint-config-next`)                                               |
| `generate:types`                      | Regenerate `src/payload-types.ts` after schema changes                                                |
| `generate:importmap`                  | Regenerate the admin import map after adding or changing admin components                             |
| `payload <cmd>`                       | Payload CLI: `migrate*`, `jobs:run`, `run <script>`, ...                                              |
| `test:int`                            | Vitest integration tests (`tests/int`)                                                                |
| `test:e2e`                            | Playwright tests (`tests/e2e`)                                                                        |
| `test`                                | Both test suites                                                                                      |
| `dev:prod`                            | Clean production build, then serve it locally                                                         |
| `reinstall`                           | Delete `node_modules` and run `npm ci`                                                                |

## Testing

- **Integration (Vitest).** `npm run test:int` runs `tests/int/**/*.int.spec.ts` in jsdom and loads `.env`. It boots Payload against `DATABASE_URL`, which therefore must point to a migrated database. Use a local/dev DB, not production.
- **E2E (Playwright).** `npm run test:e2e`. The config's `webServer` command is `npm run dev` with `reuseExistingServer: true`, so an already running server on port 3000 is reused. Run `npx playwright install chromium` once.
  - `admin.e2e.spec.ts` seeds and removes a `dev@payloadcms.com` test user, so run it against a dev database.
  - `frontend.e2e.spec.ts` checks the public pages, the 404 page, the mobile menu, the security headers, the sitemap and that the removed template routes answer 404.

`npm test` runs both suites.

## Troubleshooting

**Calendar or new events don't show up on the site.**
`/` and `/calendar` are rendered at build time and then re-rendered at most every 5 minutes (ISR):

- Saving, publishing or deleting an event in the admin revalidates `/` and `/calendar` immediately.
- Events written by the calendar sync appear within about 5 minutes of the sync finishing. The sync runs hourly.
- The homepage carousel shows the 3 most recent past events and the next 9 upcoming ones. `/calendar` shows the last 12 months and everything upcoming.
- Saving Hlavní stránka or Nastavení webu refreshes every page (menu and footer are shared); Stránka O nás and Členové týmu refresh `/aboutus`; Stránka Kalendář refreshes `/calendar`.

To check that the sync itself works, look for `Google Calendar sync complete: X created, Y updated, Z unpublished, N failed` in the Vercel logs, or for `Error running task` and `GOOGLE_API_KEY environment variable is not set`. Then check that the events exist in Admin → Events.

**`relation "..." does not exist`.**
The database has no schema. See [Database & migrations](#database--migrations). `push` is disabled, including in dev.

**Sync fails with a Google API error.**
Check that the key is valid, that the Calendar API is enabled for its project, and that any key restrictions allow the server. Check that `sppdfmuni@gmail.com` is shared publicly with full event details.

**Some events are missing after a sync.**
Look for `Google Calendar sync: failed to save event` in the logs. Each failing event is logged with its title and Google ID.

**"Skipping deploy calendar sync: no deployment identity env var found".**
Set `DEPLOYMENT_ID`. The hourly schedule still runs regardless.

**Images missing (404 from `/api/media/file/...`).**
`MEDIA_STORAGE` is not `r2` in Vercel's variables, an `R2_*` variable is wrong (the Vercel logs show the S3 error), or the file is not in the bucket (Cloudflare → R2). See [Deployment](#deployment-vercel).

**Vercel build fails while collecting page data.**
`DATABASE_URL` or `PAYLOAD_SECRET` is not available at build time, the DB is not reachable from the build, or the schema is behind the code (run migrations first).
