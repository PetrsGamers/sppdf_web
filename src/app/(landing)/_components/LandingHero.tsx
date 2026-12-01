import type { LandingPage, Media } from '@/payload-types'
import { landingDefaults as D } from '@/LandingPage/defaults'

import { renderHighlighted } from './highlight'
import { blurPlaceholder } from '../_lib/blurPlaceholder'
import { mediaSrcSet } from '../_lib/mediaSrcSet'

type Props = {
  hero: LandingPage['hero']
}

export async function LandingHero({ hero }: Props) {
  const badge = hero?.badge ?? D.hero.badge
  const headline = hero?.headline ?? D.hero.headline
  const subtitle = hero?.subtitle ?? D.hero.subtitle
  const ctaPrimaryLabel = hero?.ctaPrimary?.label ?? D.hero.ctaPrimary.label
  const ctaPrimaryLink = hero?.ctaPrimary?.link || D.hero.ctaPrimary.link
  const ctaSecondaryLabel = hero?.ctaSecondary?.label ?? D.hero.ctaSecondary.label
  const ctaSecondaryLink = hero?.ctaSecondary?.link || D.hero.ctaSecondary.link

  const image = typeof hero?.image === 'object' ? (hero.image as Media | null) : null
  const imageUrl = image?.url || D.hero.fallbackImageUrl
  const imageAlt = image?.alt || D.hero.imageAlt
  const placeholder = await blurPlaceholder(image)

  return (
    <header className="relative pt-28 pb-12 md:pt-36 md:pb-16 overflow-hidden bg-stone-50/50">
      <div className="absolute top-0 right-0 -z-10 w-1/2 h-full opacity-5 blur-3xl bg-primary rounded-full transform translate-x-1/4 -translate-y-1/4" />
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-6">
          {badge && (
            <p className="text-sm font-bold tracking-wide uppercase text-primary">{badge}</p>
          )}
          <h1 className="text-5xl md:text-7xl font-black font-headline leading-[0.95] tracking-tight text-on-surface">
            {renderHighlighted(headline)}
          </h1>
          {subtitle && (
            <p className="text-lg md:text-xl text-on-surface-variant max-w-xl leading-relaxed">
              {subtitle}
            </p>
          )}
          <div className="flex flex-wrap gap-4">
            {ctaPrimaryLabel && (
              <a
                href={ctaPrimaryLink}
                className="hero-gradient text-on-primary px-8 py-4 rounded-xl font-headline font-extrabold text-lg transition-transform hover:-translate-y-1 active:scale-95 shadow-xl shadow-primary/20"
              >
                {ctaPrimaryLabel}
              </a>
            )}
            {ctaSecondaryLabel && (
              <a
                href={ctaSecondaryLink}
                className="bg-surface-container-highest text-on-surface px-8 py-4 rounded-xl font-headline font-extrabold text-lg hover:bg-surface-container transition-colors active:scale-95"
              >
                {ctaSecondaryLabel}
              </a>
            )}
          </div>
        </div>
        <div className="relative group lg:col-span-7">
          <div className="absolute -inset-4 bg-primary/5 rounded-[2rem] transform rotate-3 transition-transform group-hover:rotate-6" />
          <img
            alt={imageAlt}
            className={`relative z-10 w-full object-cover rounded-[2rem] shadow-2xl ${
              image?.width && image.height ? 'h-auto max-h-[600px]' : 'h-[500px]'
            }`}
            width={image?.width ?? undefined}
            height={image?.height ?? undefined}
            src={imageUrl}
            srcSet={mediaSrcSet(image)}
            sizes="(min-width: 1280px) 700px, (min-width: 1024px) 55vw, 100vw"
            fetchPriority="high"
            style={
              placeholder
                ? {
                    backgroundImage: `url(${placeholder})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                : undefined
            }
          />
        </div>
      </div>
    </header>
  )
}
