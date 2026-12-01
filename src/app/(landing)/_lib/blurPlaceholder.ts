import path from 'path'
import { cache } from 'react'
import sharp from 'sharp'

import type { Media } from '@/payload-types'

// Same folder as `upload.staticDir` in src/collections/Media.ts; in production it is the mounted media volume.
const MEDIA_DIR = path.resolve(process.cwd(), 'public/media')

/**
 * A tiny copy of an uploaded image as a data URL, shown behind the image until it has loaded.
 * The browser scales the 24 px picture up smoothly, so it reads as a blurred preview.
 */
export const blurPlaceholder = cache(async (media: Media | null): Promise<string | undefined> => {
  const file = media?.sizes?.thumbnail?.filename || media?.filename
  if (!file) return undefined
  try {
    const preview = await sharp(path.join(MEDIA_DIR, file))
      .resize(24)
      .jpeg({ quality: 60 })
      .toBuffer()
    return `data:image/jpeg;base64,${preview.toString('base64')}`
  } catch {
    return undefined
  }
})
