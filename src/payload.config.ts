import { postgresAdapter } from '@payloadcms/db-postgres'
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import { cs } from '@payloadcms/translations/languages/cs'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { defaultLexical } from '@/fields/defaultLexical'
import { AboutPage } from './AboutPage/config'
import { CalendarPage } from './CalendarPage/config'
import { SiteSettings } from './SiteSettings/config'
import { Events } from './collections/Events'
import { Media } from './collections/Media'
import { TeamMembers } from './collections/TeamMembers'
import { Users } from './collections/Users'
import { importFacebookEventsHandler } from './jobs/importFacebookEvents'
import { syncGoogleCalendarHandler } from './jobs/syncGoogleCalendar'
import { LandingPage } from './LandingPage/config'
import { netlifyBlobsAdapter } from './storage/netlifyBlobs'
import { getServerSideURL } from './utilities/getURL'
import { isServerless } from './utilities/isServerless'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const getDeploymentIdentity = (): { source: string; value: string } | null => {
  const candidates: Array<{ source: string; value: string | undefined }> = [
    { source: 'DEPLOYMENT_ID', value: process.env.DEPLOYMENT_ID },
    { source: 'SOURCE_COMMIT', value: process.env.SOURCE_COMMIT },
    { source: 'VERCEL_GIT_COMMIT_SHA', value: process.env.VERCEL_GIT_COMMIT_SHA },
    { source: 'RAILWAY_GIT_COMMIT_SHA', value: process.env.RAILWAY_GIT_COMMIT_SHA },
    { source: 'RENDER_GIT_COMMIT', value: process.env.RENDER_GIT_COMMIT },
    { source: 'HEROKU_RELEASE_VERSION', value: process.env.HEROKU_RELEASE_VERSION },
    // Netlify's build commit, inlined by next.config.js so the functions see it at runtime.
    { source: 'COMMIT_REF', value: process.env.COMMIT_REF },
    // Coolify fallback: can change across deploys even if commit hash is missing.
    { source: 'COOLIFY_CONTAINER_NAME', value: process.env.COOLIFY_CONTAINER_NAME },
    { source: 'HOSTNAME', value: process.env.HOSTNAME },
  ]

  for (const candidate of candidates) {
    // Docker images often set HOSTNAME=0.0.0.0, which never changes between deploys.
    if (candidate.source === 'HOSTNAME' && ['0.0.0.0', 'localhost'].includes(candidate.value || '')) {
      continue
    }
    if (candidate.value) {
      return { source: candidate.source, value: candidate.value }
    }
  }

  return null
}

export default buildConfig({
  admin: {
    components: {
      // Czech welcome text on the login screen.
      beforeLogin: ['@/components/BeforeLogin'],
      // Czech "how to edit the website" guide above the dashboard.
      beforeDashboard: ['@/components/BeforeDashboard'],
    },
    meta: {
      titleSuffix: ' – administrace SP-PDF',
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    push: false, // Don't auto-push schema changes
    // Migrations run before every build via `npm run migrate` (package.json "prebuild").
    migrationDir: './migrations',
  }),
  // Order matters: it is the order of groups and items in the admin sidebar.
  collections: [TeamMembers, Media, Events, Users],
  serverURL: getServerSideURL(),
  cors: [getServerSideURL()].filter(Boolean),
  csrf: [getServerSideURL()].filter(Boolean),
  globals: [LandingPage, AboutPage, CalendarPage, SiteSettings],
  i18n: {
    // Admin UI in Czech; editors can switch to English in their account settings.
    supportedLanguages: { cs, en },
    fallbackLanguage: 'cs',
  },
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  plugins: [
    cloudStoragePlugin({
      enabled: process.env.MEDIA_STORAGE === 'netlify-blobs',
      // Keeps the plugin's columns in the schema everywhere, so local dev and Netlify share migrations.
      alwaysInsertFields: true,
      collections: { media: { adapter: netlifyBlobsAdapter } },
    }),
  ],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean => {
        // Allow logged in users to execute this endpoint (default)
        if (req.user) return true

        const secret = process.env.CRON_SECRET
        if (!secret) return false

        // If there is no logged in user, then check
        // for the Vercel Cron secret to be present as an
        // Authorization header:
        const authHeader = req.headers.get('authorization')
        return authHeader === `Bearer ${secret}`
      },
    },
    tasks: [
      {
        slug: 'syncGoogleCalendar',
        handler: syncGoogleCalendarHandler,
        inputSchema: [],
        outputSchema: [
          { name: 'synced', type: 'number' },
          { name: 'created', type: 'number' },
          { name: 'updated', type: 'number' },
        ],
        retries: {
          attempts: 2,
          backoff: { type: 'exponential', delay: 60000 },
        },
        // Hourly; the autoRun below, or netlify/functions/run-payload-jobs.ts, runs the queued job.
        schedule: [{ cron: '0 * * * *', queue: 'default' }],
      },
      {
        slug: 'importFacebookEvents',
        handler: importFacebookEventsHandler,
        inputSchema: [],
        outputSchema: [
          { name: 'created', type: 'number' },
          { name: 'updated', type: 'number' },
          { name: 'linked', type: 'number' },
        ],
        retries: {
          attempts: 2,
          backoff: { type: 'exponential', delay: 60000 },
        },
        // Half past, so it runs after the Google Calendar sync and can link to its events.
        schedule: [{ cron: '30 * * * *', queue: 'default' }],
      },
    ],
    deleteJobOnComplete: true,
    // A serverless instance is frozen between requests, so its cron would never fire reliably.
    // There netlify/functions/run-payload-jobs.ts calls the jobs endpoint instead.
    autoRun: isServerless() ? [] : [{ cron: '*/5 * * * *', queue: 'default' }],
  },
  onInit: async (payload) => {
    // `next build` also initialises Payload (static generation); never sync from the build.
    if (process.env.NEXT_PHASE === 'phase-production-build') return
    // Set by scripts/migrate.ts.
    if (process.env.SKIP_DEPLOY_CALENDAR_SYNC === 'true') return

    const deploymentIdentity = getDeploymentIdentity()
    if (!deploymentIdentity) {
      payload.logger.warn(
        'Skipping deploy calendar sync: no deployment identity env var found. Set DEPLOYMENT_ID if needed.',
      )
      return
    }

    const deploymentId = `${deploymentIdentity.source}:${deploymentIdentity.value}`

    const key = 'jobs:syncGoogleCalendar:lastDeployment'

    try {
      const lastDeploymentId = await payload.kv.get<string>(key)
      if (lastDeploymentId === deploymentId) return

      // Queue on the default queue instead of running inline: this doesn't block startup or the
      // first request, and the next jobs run (autoRun cron within 5 minutes, or the hourly Netlify
      // scheduled function) picks it up, including the task's retries if Google fails.
      await payload.jobs.queue({
        task: 'syncGoogleCalendar',
        input: {},
        queue: 'default',
        overrideAccess: true,
      })

      await payload.kv.set(key, deploymentId)
      payload.logger.info(`Queued deploy calendar sync for deployment ${deploymentId}`)
    } catch (error) {
      payload.logger.error(`Failed deploy calendar sync trigger: ${String(error)}`)
    }
  },
})
