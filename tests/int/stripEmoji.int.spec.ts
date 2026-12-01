import { describe, expect, it } from 'vitest'

import { stripEmoji } from '@/app/(landing)/_lib/stripEmoji'

describe('stripEmoji', () => {
  it('removes emoji, including joined, flagged and keycap ones, and tidies the spaces left behind', () => {
    expect(stripEmoji('BENEFIČNÍ PUBQUIZ - Nalaď se (na hudbu)! 🎶')).toBe(
      'BENEFIČNÍ PUBQUIZ - Nalaď se (na hudbu)!',
    )
    expect(stripEmoji('📍Maison Club & Lounge\n📅 2. 12. od 21:00\n💸 Vstup: 250,-')).toBe(
      'Maison Club & Lounge\n2. 12. od 21:00\nVstup: 250,-',
    )
    expect(stripEmoji('Tančilo se 💃🏼 a 👨‍👩‍👧 slavilo 🇨🇿‼️ 1️⃣')).toBe('Tančilo se a slavilo 1')
  })

  it('leaves ordinary Czech text alone', () => {
    expect(stripEmoji('Vstupné 200,- tým, 19:30 v Koma Lounge & Bar')).toBe(
      'Vstupné 200,- tým, 19:30 v Koma Lounge & Bar',
    )
  })
})
