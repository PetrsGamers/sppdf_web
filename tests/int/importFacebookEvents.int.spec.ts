// @vitest-environment node
import { createLocalReq, getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import {
  cleanTitle,
  importFacebookEventsHandler,
  importWindowStart,
  registrationLinkFrom,
  toEventData,
  type FacebookEvent,
} from '@/jobs/importFacebookEvents'
import { sameEvent, sameTitle } from '@/jobs/eventSources'
import config from '@/payload.config'

describe('importWindowStart', () => {
  it('starts on 1 September of the current academic year', () => {
    expect(importWindowStart(new Date(2026, 11, 1))).toEqual(new Date(2026, 8, 1))
    expect(importWindowStart(new Date(2026, 8, 1))).toEqual(new Date(2026, 8, 1))
    expect(importWindowStart(new Date(2027, 2, 15))).toEqual(new Date(2026, 8, 1))
    expect(importWindowStart(new Date(2026, 7, 31))).toEqual(new Date(2025, 8, 1))
  })
})

describe('toEventData', () => {
  it('maps a Facebook event to a website event in Prague time', () => {
    const [data] = toEventData({
      id: '111',
      name: 'Benefiční pubkvíz',
      description: 'Přijďte!',
      start_time: '2030-12-01T19:00:00+0100',
      end_time: '2030-12-01T22:00:00+0100',
      place: { name: 'Klub Leitnerova', location: { street: 'Leitnerova 1', city: 'Brno' } },
    })
    expect(data).toMatchObject({
      title: 'Benefiční pubkvíz',
      time: '19:00',
      duration: '3 hodiny',
      location: 'Klub Leitnerova, Leitnerova 1, Brno',
      description: 'Přijďte!',
      facebookEventId: '111',
    })
    expect(data.registrationUrl).toBeUndefined()
    expect(data.date).toBe('2030-12-01T18:00:00.000Z')
  })

  it('creates one website event per date of a repeating event', () => {
    const data = toEventData({
      id: '200',
      name: 'Taneční lekce',
      start_time: '2030-12-02T18:00:00+0100',
      ticket_uri: 'https://forms.example/tanec',
      event_times: [
        { id: '201', start_time: '2030-12-02T18:00:00+0100' },
        { id: '202', start_time: '2030-12-09T18:00:00+0100' },
      ],
    })
    expect(data.map((d) => d.facebookEventId)).toEqual(['201', '202'])
    expect(data.every((d) => d.registrationUrl === 'https://forms.example/tanec')).toBe(true)
  })
})

describe('cleanTitle', () => {
  it('drops dates and the bare organisation name but keeps other parts', () => {
    expect(cleanTitle('ULTIMÁTNÍ GAMENIGHT // 24.11.2026')).toBe('ULTIMÁTNÍ GAMENIGHT')
    expect(cleanTitle('BRNO EXPRESS // 23.9.2026 // SP-PDF MUNI')).toBe('BRNO EXPRESS')
    expect(cleanTitle('PIVNÍ STEZKA + AFTERPARTY // 16.9. 2026 // SP-PDF MUNI')).toBe(
      'PIVNÍ STEZKA + AFTERPARTY',
    )
    expect(cleanTitle('SP-PDF BEERPONG LIGA // 2.KOLO 10.SEZÓNA')).toBe(
      'SP-PDF BEERPONG LIGA // 2.KOLO 10.SEZÓNA',
    )
    expect(cleanTitle('KÁMEN NŮŽKY PAPÍR // TURNAJ SP-PDF MUNI')).toBe(
      'KÁMEN NŮŽKY PAPÍR // TURNAJ SP-PDF MUNI',
    )
  })
})

describe('registrationLinkFrom', () => {
  it('takes the first non-social link from the description', () => {
    expect(
      registrationLinkFrom(
        'Více na https://www.facebook.com/sppdfmuni. Zapiš se: https://docs.google.com/forms/d/e/abc/viewform?usp=dialog.',
      ),
    ).toBe('https://docs.google.com/forms/d/e/abc/viewform?usp=dialog')
    expect(registrationLinkFrom('Bez registrace, přijď!')).toBeUndefined()
    expect(registrationLinkFrom(undefined)).toBeUndefined()
  })

  it('becomes the registration link of the imported event', () => {
    const [data] = toEventData({
      id: '300',
      name: 'Gamenight',
      start_time: '2030-12-03T19:00:00+0100',
      description: 'Tabulka: https://docs.google.com/spreadsheets/d/xyz/edit?usp=drivesdk',
    })
    expect(data.registrationUrl).toBe(
      'https://docs.google.com/spreadsheets/d/xyz/edit?usp=drivesdk',
    )
  })
})

describe('sameTitle', () => {
  it('ignores case, accents and punctuation, and accepts one title inside the other', () => {
    expect(sameTitle('PLES PDF 2027', 'Ples PdF')).toBe(true)
    expect(sameTitle('Vše za 25 party!', 'vse za 25 party')).toBe(true)
    expect(sameTitle('Beerpong IV.', 'Pubkvíz')).toBe(false)
    expect(sameTitle('PdF', 'Ples PdF')).toBe(false)
    expect(sameTitle(' benefiční Beeryoga', 'BENEFIČNÍ BEER YOGA')).toBe(true)
  })
})

describe('sameEvent', () => {
  it('matches on the same Prague day by title or by start time', () => {
    const fb = {
      date: '2030-12-02T20:00:00.000Z',
      title: 'PYŽAMOVÁ VŠE ZA 25,- PÁRTY',
      time: '21:00',
    }
    expect(sameEvent(fb, { date: '2030-12-02T08:00:00.000Z', title: 'vše za 25 party' })).toBe(true)
    expect(
      sameEvent(fb, { date: '2030-12-02T20:00:00.000Z', title: 'Večírek', time: '21:00' }),
    ).toBe(true)
    expect(
      sameEvent(fb, { date: '2030-12-02T18:00:00.000Z', title: 'Večírek', time: '19:00' }),
    ).toBe(false)
    expect(sameEvent(fb, { date: '2030-12-03T20:00:00.000Z', title: 'vše za 25 party' })).toBe(
      false,
    )
  })

  it('matches a short working name that shares a distinctive word, but not a generic one', () => {
    const league = {
      date: '2030-10-07T17:30:00.000Z',
      title: 'SP-PDF BEERPONG LIGA // 2.KOLO 10.SEZÓNA',
      time: '19:30',
    }
    expect(sameEvent(league, { date: '2030-10-07T00:00:00.000Z', title: 'beerpong II.' })).toBe(
      true,
    )
    const darts = { date: '2030-10-07T17:00:00.000Z', title: 'Turnaj v šipkách', time: '19:00' }
    expect(
      sameEvent(darts, {
        date: '2030-10-07T15:00:00.000Z',
        title: 'Turnaj v piškvorkách',
        time: '17:00',
      }),
    ).toBe(false)
  })
})

describe('importFacebookEventsHandler', () => {
  let payload: Payload
  let googleTwinId: number
  const ids = {
    fresh: 'test-fb-fresh',
    twin: 'test-fb-twin',
    cancelled: 'test-fb-cancelled',
    moved: 'test-fb-moved',
    recent: 'test-fb-recent',
    old: 'test-fb-old',
    lone: 'test-fb-lone',
  }

  let coverJpeg: Buffer
  const COVER_URL = 'https://scontent.example/cover.jpg'
  const graphResponse = (events: FacebookEvent[]) =>
    vi.fn(async (url: string | URL) =>
      String(url).startsWith(COVER_URL)
        ? new Response(new Uint8Array(coverJpeg), {
            status: 200,
            headers: { 'content-type': 'image/jpeg' },
          })
        : new Response(JSON.stringify({ data: events }), { status: 200 }),
    )

  const run = async () => {
    const req = await createLocalReq({}, payload)
    await importFacebookEventsHandler({ req } as Parameters<typeof importFacebookEventsHandler>[0])
  }

  const fresh: FacebookEvent = {
    id: ids.fresh,
    name: 'Test FB akce',
    start_time: '2030-11-20T18:00:00+0100',
    end_time: '2030-11-20T20:00:00+0100',
    cover: { id: 'test-cover-fresh', source: COVER_URL },
  }
  const twin: FacebookEvent = {
    id: ids.twin,
    name: 'TEST PLES PDF 2030',
    start_time: '2030-11-21T20:00:00+0100',
    description: 'Přihlášky: https://docs.google.com/forms/d/e/test-ples/viewform',
    cover: { id: 'test-cover-twin', source: COVER_URL },
  }
  const cancelled: FacebookEvent = {
    id: ids.cancelled,
    name: 'Test zrušená akce',
    start_time: '2030-11-22T18:00:00+0100',
    is_canceled: true,
  }

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    coverJpeg = await sharp({
      create: { width: 400, height: 210, channels: 3, background: '#1877f2' },
    })
      .jpeg()
      .toBuffer()
    vi.stubEnv('FACEBOOK_PAGE_ID', 'test-page')
    vi.stubEnv('FACEBOOK_PAGE_TOKEN', 'test-token')
    const google = await payload.create({
      collection: 'events',
      data: {
        title: 'Test Ples PdF',
        slug: 'test-ples-pdf-google',
        date: '2030-11-21T18:00:00.000Z',
        googleCalendarEventId: 'test-google-twin',
        registrationUrl: 'https://www.facebook.com/events/old-fallback',
        _status: 'published',
      },
      draft: false,
      context: { disableRevalidate: true },
    })
    googleTwinId = google.id
  })

  afterAll(async () => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    await payload.delete({
      collection: 'events',
      where: {
        or: [
          { facebookEventId: { in: Object.values(ids) } },
          {
            googleCalendarEventId: {
              in: ['test-google-twin', 'test-google-moved', 'test-google-lone'],
            },
          },
        ],
      },
      context: { disableRevalidate: true },
    })
    await payload.delete({
      collection: 'media',
      where: { filename: { like: 'fb-cover-test-cover' } },
    })
  })

  it('creates new events, links Google Calendar twins and skips cancelled events', async () => {
    vi.stubGlobal('fetch', graphResponse([fresh, twin, cancelled]))
    await run()

    const created = await payload.find({
      collection: 'events',
      where: { facebookEventId: { equals: ids.fresh } },
    })
    expect(created.docs).toHaveLength(1)
    expect(created.docs[0]).toMatchObject({
      _status: 'published',
      time: '18:00',
      duration: '2 hodiny',
    })
    expect(created.docs[0].registrationUrl ?? null).toBeNull()
    const createdImage = created.docs[0].image
    expect(typeof createdImage === 'object' && createdImage?.filename).toMatch(
      /^fb-cover-test-cover-fresh/,
    )

    const linked = await payload.findByID({ collection: 'events', id: googleTwinId })
    expect(linked.facebookEventId).toBe(ids.twin)
    // The old Facebook-page fallback is replaced by the real sign-up link from the description.
    expect(linked.registrationUrl).toBe('https://docs.google.com/forms/d/e/test-ples/viewform')
    expect(typeof linked.image === 'object' && linked.image?.filename).toMatch(
      /^fb-cover-test-cover-twin/,
    )
    // Facebook is the primary source, so it also sets the title, time and description.
    expect(linked).toMatchObject({
      title: 'TEST PLES PDF 2030',
      time: '20:00',
      description: twin.description,
    })

    const sameFacebookEvent = await payload.find({
      collection: 'events',
      where: { facebookEventId: { equals: ids.twin } },
    })
    expect(sameFacebookEvent.docs.map((doc) => doc.id)).toEqual([googleTwinId])

    const skipped = await payload.find({
      collection: 'events',
      where: { facebookEventId: { equals: ids.cancelled } },
    })
    expect(skipped.totalDocs).toBe(0)
  })

  it('imports events of the current academic year but not older ones', async () => {
    const start = importWindowStart().getTime()
    const day = 24 * 60 * 60 * 1000
    vi.stubGlobal(
      'fetch',
      graphResponse([
        {
          id: ids.recent,
          name: 'Test akce v tomto roce',
          start_time: new Date(start + day).toISOString(),
        },
        { id: ids.old, name: 'Test stará akce', start_time: new Date(start - day).toISOString() },
      ]),
    )
    await run()

    const imported = await payload.find({
      collection: 'events',
      where: { facebookEventId: { in: [ids.recent, ids.old] } },
    })
    expect(imported.docs.map((doc) => doc.facebookEventId)).toEqual([ids.recent])
  })

  it('restores a missing R2 cover variant without replacing the media record', async () => {
    const graph = graphResponse([fresh, twin, cancelled])
    vi.stubGlobal('fetch', graph)
    await run()
    const {
      docs: [before],
    } = await payload.find({
      collection: 'events',
      where: { facebookEventId: { equals: ids.fresh } },
    })
    const cover = before.image
    if (!cover || typeof cover !== 'object') throw new Error('Expected the imported cover')
    const missing = cover.sizes?.thumbnail?.url
    expect(missing).toBeTruthy()

    const fetch = vi.fn(async (url: string | URL, options?: RequestInit) =>
      options?.headers && new Headers(options.headers).has('range')
        ? new Response(null, { status: url === missing ? 404 : 206 })
        : graph(url),
    )
    const update = vi.spyOn(payload, 'update')
    const oldStorage = process.env.MEDIA_STORAGE
    vi.stubEnv('MEDIA_STORAGE', 'r2')
    vi.stubGlobal('fetch', fetch)
    try {
      await run()

      expect(fetch).toHaveBeenCalledWith(missing, expect.objectContaining({ cache: 'no-store' }))
      expect(update).toHaveBeenCalledWith(
        expect.objectContaining({
          collection: 'media',
          id: cover.id,
          overwriteExistingFiles: true,
        }),
      )
      expect(fetch.mock.calls.filter(([url]) => url === COVER_URL)).toHaveLength(1)
      const after = await payload.findByID({ collection: 'events', id: before.id })
      expect(after.image).toMatchObject({ id: cover.id, filename: cover.filename })
    } finally {
      update.mockRestore()
      vi.stubEnv('MEDIA_STORAGE', oldStorage)
    }
  })

  it('unpublishes events that disappear from Facebook, including linked ones', async () => {
    vi.stubGlobal('fetch', graphResponse([]))
    await run()

    const removed = await payload.find({
      collection: 'events',
      where: { facebookEventId: { equals: ids.fresh } },
      draft: true,
    })
    expect(removed.docs[0]._status).toBe('draft')

    const linked = await payload.findByID({ collection: 'events', id: googleTwinId, draft: true })
    expect(linked._status).toBe('draft')
  })

  it('changes nothing when the token stops working', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ error: { code: 190, message: 'expired' } }), {
            status: 400,
          }),
      ),
    )
    const before = await payload.count({
      collection: 'events',
      where: { _status: { equals: 'published' } },
    })
    await expect(run()).rejects.toThrow('Facebook Graph API error 190')
    const after = await payload.count({
      collection: 'events',
      where: { _status: { equals: 'published' } },
    })
    expect(after.totalDocs).toBe(before.totalDocs)
  })

  it('replaces its own copy with a link once the Facebook date matches a Google event', async () => {
    const moved: FacebookEvent = {
      id: ids.moved,
      name: 'TEST PYŽAMOVÁ PÁRTY // 2.12.2030',
      start_time: '2030-12-12T21:00:00+0100',
    }
    const google = await payload.create({
      collection: 'events',
      data: {
        title: 'test pyzamova party',
        slug: 'test-pyzamova-party-google',
        date: '2030-12-02T20:00:00.000Z',
        googleCalendarEventId: 'test-google-moved',
        _status: 'published',
      },
      draft: false,
      context: { disableRevalidate: true },
    })

    vi.stubGlobal('fetch', graphResponse([moved]))
    await run()
    const copy = await payload.find({
      collection: 'events',
      where: { facebookEventId: { equals: ids.moved } },
    })
    expect(copy.docs[0].id).not.toBe(google.id)

    vi.stubGlobal('fetch', graphResponse([{ ...moved, start_time: '2030-12-02T21:00:00+0100' }]))
    await run()
    const after = await payload.find({
      collection: 'events',
      where: { facebookEventId: { equals: ids.moved } },
    })
    expect(after.docs.map((doc) => doc.id)).toEqual([google.id])
    expect(after.docs[0].title).toBe('TEST PYŽAMOVÁ PÁRTY')
  })

  it('links the only all-day Google entry of the day even under an unrelated name', async () => {
    const google = await payload.create({
      collection: 'events',
      data: {
        title: 'test deskovkový večer',
        slug: 'test-deskovkovy-vecer-google',
        date: '2030-11-25T00:00:00.000Z',
        googleCalendarEventId: 'test-google-lone',
        _status: 'published',
      },
      draft: false,
      context: { disableRevalidate: true },
    })

    vi.stubGlobal(
      'fetch',
      graphResponse([
        { id: ids.lone, name: 'TEST ULTIMÁTNÍ GAMENIGHT', start_time: '2030-11-25T19:00:00+0100' },
      ]),
    )
    await run()

    const linked = await payload.find({
      collection: 'events',
      where: { facebookEventId: { equals: ids.lone } },
    })
    expect(linked.docs.map((doc) => doc.id)).toEqual([google.id])
  })
})
