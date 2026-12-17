import type { Metadata } from 'next'

import type { Media } from '@/payload-types'
import { siteDefaults } from '@/SiteSettings/defaults'
import { getServerSideURL } from '@/utilities/getURL'

import { getGlobal } from './getGlobal'

type PageSeo =
  | {
      title?: string | null
      description?: string | null
      image?: (number | null) | Media
    }
  | null
  | undefined

type ShareImage = { url: string; width?: number; height?: number }

/**
 * The 1200×630 "og" crop of an upload when it exists. The size goes out as og:image:width and
 * og:image:height, without which Facebook leaves the image out of the very first share.
 */
function shareImage(media: (number | null) | Media | undefined): ShareImage | undefined {
  if (!media || typeof media !== 'object') return undefined
  const image = media.sizes?.og?.url ? media.sizes.og : media
  if (!image.url) return undefined
  return { url: image.url, width: image.width ?? undefined, height: image.height ?? undefined }
}

/** Site-wide metadata defaults from "Nastavení webu", used by every root layout. */
export async function buildSiteMetadata(): Promise<Metadata> {
  const settings = await getGlobal('site-settings')
  const title = settings.seo?.defaultTitle || siteDefaults.seo.defaultTitle
  const description = settings.seo?.defaultDescription || siteDefaults.seo.defaultDescription
  const favicon =
    (typeof settings.favicon === 'object' && settings.favicon?.url) || siteDefaults.faviconUrl
  const ogImage = shareImage(settings.seo?.ogImage)

  return {
    metadataBase: new URL(getServerSideURL()),
    title,
    description,
    icons: { icon: favicon },
    openGraph: {
      type: 'website',
      locale: 'cs_CZ',
      siteName: settings.siteName || siteDefaults.siteName,
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  }
}

/**
 * Builds Next.js metadata for a (landing) page from its "SEO a sdílení" tab, falling back to
 * the defaults in "Nastavení webu". Relative image URLs resolve against `metadataBase`
 * set in the (landing) layout.
 */
export async function buildPageMetadata(seo: PageSeo, path: string): Promise<Metadata> {
  const settings = await getGlobal('site-settings')

  const siteName = settings.siteName || siteDefaults.siteName
  const title = seo?.title || settings.seo?.defaultTitle || siteDefaults.seo.defaultTitle
  const description =
    seo?.description || settings.seo?.defaultDescription || siteDefaults.seo.defaultDescription
  const image = shareImage(seo?.image) || shareImage(settings.seo?.ogImage)
  const images = image ? [image] : undefined
  const canonical = new URL(path, process.env.SEO_CANONICAL_URL || getServerSideURL())

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      locale: 'cs_CZ',
      siteName,
      title,
      description,
      url: canonical,
      images,
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      images,
    },
  }
}
