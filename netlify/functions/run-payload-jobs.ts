import type { Config } from '@netlify/functions'

export default async function runPayloadJobs() {
  const response = await fetch(
    `${Netlify.env.get('NEXT_PUBLIC_SERVER_URL')}/api/payload-jobs/run?queue=default`,
    { headers: { Authorization: `Bearer ${Netlify.env.get('CRON_SECRET')}` } },
  )
  const body = await response.text()
  if (!response.ok) {
    throw new Error(`Payload jobs run failed with ${response.status}: ${body}`)
  }
  console.log(`Payload jobs run: ${body}`)
}

// The run endpoint queues due schedules before running jobs. At :35 both the Google Calendar sync
// (:00) and the Facebook import (:30) are due, so one hourly call covers them.
export const config: Config = { schedule: '35 * * * *' }
