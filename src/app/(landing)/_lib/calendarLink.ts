/** Query parameter of /calendar that opens the month and day of one event. */
export const EVENT_PARAM = 'akce'

export function calendarEventHref(eventId: number | string): string {
  return `/calendar?${EVENT_PARAM}=${eventId}`
}
