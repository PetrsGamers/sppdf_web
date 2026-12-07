import type { CollectionBeforeChangeHook } from 'payload'

import { APIError } from 'payload'

import type { Media } from '@/payload-types'

/*
 * Cloudflare R2 offers no spending cap, so the app keeps uploads far inside its free tier
 * (10 GB stored, 1 million writes a month). Reads need no limit here: they only happen when
 * Vercel's CDN misses, and Vercel Hobby pauses the site long before R2's 10 million free reads.
 * This runs before the storage plugin's afterChange hook writes anything to the bucket.
 */
export const MAX_STORED_BYTES = 5 * 1024 ** 3
export const MAX_WRITES_PER_MONTH = 20_000

export const monthlyWritesKey = (now = new Date()) =>
  `media:writes:${now.toISOString().slice(0, 7)}`

export const limitMediaUploads: CollectionBeforeChangeHook<Media> = async ({ data, req }) => {
  const newSizes = Object.values(data.sizes ?? {}).filter((size) => size?.filename)
  // A new file writes the original and every size; a re-crop rewrites only the sizes.
  const writes = req.file ? 1 + newSizes.length : Object.keys(req.payloadUploadSizes ?? {}).length
  if (writes === 0) return data

  const key = monthlyWritesKey()
  const writesThisMonth = (await req.payload.kv.get<number>(key)) ?? 0
  if (writesThisMonth + writes > MAX_WRITES_PER_MONTH) {
    throw new APIError(
      'Tento měsíc už se nahrálo tolik obrázků, kolik web zdarma unese. Zkuste to příští měsíc, nebo napište správci webu.',
      429,
      undefined,
      true,
    )
  }

  const newBytes = req.file
    ? (data.filesize ?? req.file.size) +
      newSizes.reduce((sum, size) => sum + (size?.filesize ?? 0), 0)
    : Object.values(req.payloadUploadSizes ?? {}).reduce((sum, buffer) => sum + buffer.length, 0)
  const { docs } = await req.payload.find({
    collection: 'media',
    depth: 0,
    pagination: false,
    select: { filesize: true, sizes: true },
    req,
  })
  const storedBytes = docs.reduce(
    (sum, doc) =>
      sum +
      (doc.filesize ?? 0) +
      Object.values(doc.sizes ?? {}).reduce(
        (sizesSum, size) => sizesSum + (size?.filesize ?? 0),
        0,
      ),
    0,
  )
  if (storedBytes + newBytes > MAX_STORED_BYTES) {
    throw new APIError(
      'Úložiště obrázků je plné (limit 5 GB, aby web zůstal zdarma). Smažte nepoužívané obrázky, nebo napište správci webu.',
      413,
      undefined,
      true,
    )
  }

  await req.payload.kv.set(key, writesThisMonth + writes)
  return data
}
