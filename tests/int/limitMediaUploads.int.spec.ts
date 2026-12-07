// @vitest-environment node
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { MAX_WRITES_PER_MONTH, monthlyWritesKey } from '@/hooks/limitMediaUploads'
import config from '@/payload.config'

describe('limitMediaUploads', () => {
  let payload: Payload
  let image: Buffer
  let previousWrites: number | null
  const key = monthlyWritesKey()

  const upload = () =>
    payload.create({
      collection: 'media',
      data: { alt: 'test-limit-uploads' },
      file: {
        data: image,
        mimetype: 'image/png',
        name: 'test-limit-uploads.png',
        size: image.length,
      },
      context: { disableRevalidate: true },
    })

  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    previousWrites = await payload.kv.get<number>(key)
    // Wider than every configured size, so all of them are generated.
    image = await sharp({
      create: { width: 2000, height: 1000, channels: 3, background: '#336699' },
    })
      .png()
      .toBuffer()
  })

  afterAll(async () => {
    await payload.delete({
      collection: 'media',
      where: { alt: { equals: 'test-limit-uploads' } },
      context: { disableRevalidate: true },
    })
    if (previousWrites === null) await payload.kv.delete(key)
    else await payload.kv.set(key, previousWrites)
  })

  it('counts the original and every image size as writes', async () => {
    await payload.kv.set(key, 0)
    const doc = await upload()
    const sizes = Object.values(doc.sizes ?? {}).filter((size) => size?.filename)
    expect(sizes.length).toBe(7)
    expect(await payload.kv.get<number>(key)).toBe(8)
  })

  it('refuses an upload once the month’s writes are used up', async () => {
    await payload.kv.set(key, MAX_WRITES_PER_MONTH - 1)
    const before = await payload.count({ collection: 'media' })
    await expect(upload()).rejects.toThrow(/Tento měsíc/)
    expect((await payload.count({ collection: 'media' })).totalDocs).toBe(before.totalDocs)
    expect(await payload.kv.get<number>(key)).toBe(MAX_WRITES_PER_MONTH - 1)
  })
})
