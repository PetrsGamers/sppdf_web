'use client'

import { useEffect, useRef } from 'react'

import type { LandingPage } from '@/payload-types'
import { JOIN_LINK, landingDefaults as D } from '@/LandingPage/defaults'

import { isExternal, SocialIcon } from './SocialIcon'

export function JoinModal({ content }: { content: LandingPage['joinModal'] }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const heading = content?.heading ?? D.joinModal.heading
  const text = content?.text ?? D.joinModal.text
  const buttonLabel = content?.buttonLabel ?? D.joinModal.buttonLabel
  const buttonLink = content?.buttonLink || D.joinModal.buttonLink

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const open = () => {
      if (!dialog.open) dialog.showModal()
    }

    // Join buttons are plain CMS links (href="#nabor") anywhere on the site, so their clicks are
    // caught here, in the capture phase, before any link handler navigates.
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null
      if (!target?.closest(`a[href="${JOIN_LINK}"]`)) return
      event.preventDefault()
      open()
    }
    document.addEventListener('click', onClick, true)
    if (window.location.hash === JOIN_LINK) open()
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  const onClose = () => {
    if (window.location.hash === JOIN_LINK) {
      history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="join-modal-heading"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[2rem] bg-white p-0 shadow-2xl backdrop:bg-stone-900/60 backdrop:backdrop-blur-sm"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className="relative p-8 pt-14 md:p-10 md:pt-14 text-center">
        <button
          type="button"
          aria-label="Zavřít"
          className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full text-stone-600 hover:bg-stone-100 transition-colors"
          onClick={() => dialogRef.current?.close()}
        >
          <span aria-hidden="true" className="material-symbols-outlined">
            close
          </span>
        </button>
        {heading && (
          <h2
            id="join-modal-heading"
            className="text-3xl font-extrabold font-headline tracking-tight text-on-surface mb-4"
          >
            {heading}
          </h2>
        )}
        {text && <p className="text-lg text-on-surface-variant leading-relaxed mb-8">{text}</p>}
        {buttonLabel && (
          <a
            href={buttonLink}
            className="hero-gradient text-on-primary px-8 py-4 rounded-xl font-headline font-extrabold text-lg inline-flex items-center gap-2 transition-transform hover:-translate-y-1 active:scale-95 shadow-xl shadow-primary/20"
            {...(isExternal(buttonLink) && { target: '_blank', rel: 'noopener noreferrer' })}
          >
            <SocialIcon link={{ icon: 'arrow_forward', url: buttonLink }} size={22} />
            {buttonLabel}
          </a>
        )}
      </div>
    </dialog>
  )
}
