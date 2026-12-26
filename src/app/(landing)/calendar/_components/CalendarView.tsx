'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, Facebook } from 'lucide-react'
import type { CalendarPage, Event } from '@/payload-types'
import { calendarDefaults } from '@/CalendarPage/defaults'

import { EVENT_PARAM } from '../../_lib/calendarLink'
import { mediaSrcSet } from '../../_lib/mediaSrcSet'
import { stripEmoji } from '../../_lib/stripEmoji'

type Props = {
  events: Event[]
  coverOrigin?: string
  texts?: CalendarPage['texts']
  /** Server render time (ISO). The first client render must match the cached HTML exactly. */
  renderedAt: string
}

const D = calendarDefaults.texts

const categoryColorMap: Record<string, string> = {
  orange: 'bg-orange-50 text-primary',
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-green-50 text-green-600',
  purple: 'bg-purple-50 text-purple-600',
}

const MONTH_NAMES = [
  'Leden',
  'Únor',
  'Březen',
  'Duben',
  'Květen',
  'Červen',
  'Červenec',
  'Srpen',
  'Září',
  'Říjen',
  'Listopad',
  'Prosinec',
]

const DAY_NAMES = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne']

export function CalendarView({ events, coverOrigin, texts, renderedAt }: Props) {
  const academicYearLabel = texts?.academicYearLabel ?? D.academicYearLabel
  const registerButtonLabel = texts?.registerButtonLabel ?? D.registerButtonLabel
  const defaultRegistrationUrl = texts?.defaultRegistrationUrl || D.defaultRegistrationUrl
  const facebookButtonLabel = texts?.facebookButtonLabel ?? D.facebookButtonLabel
  const selectDayText = texts?.selectDayText ?? D.selectDayText
  const noEventsText = texts?.noEventsText ?? D.noEventsText

  // Start from the server render time so hydration matches the (possibly cached) HTML,
  // then switch to the visitor's clock.
  const [now, setNow] = useState(() => new Date(renderedAt))
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [linkedEventId, setLinkedEventId] = useState<string | null>(null)
  const linkedDay = useRef<{ year: number; month: number; day: number } | null>(null)

  useEffect(() => {
    const clientNow = new Date()
    setNow(clientNow)
    const id = new URLSearchParams(window.location.search).get(EVENT_PARAM)
    const linked = id ? events.find((event) => String(event.id) === id) : undefined
    const shown = linked ? new Date(linked.date) : clientNow
    if (linked) {
      linkedDay.current = {
        year: shown.getFullYear(),
        month: shown.getMonth(),
        day: shown.getDate(),
      }
      setLinkedEventId(String(linked.id))
    }
    setYear(shown.getFullYear())
    setMonth(shown.getMonth())
  }, [events])

  useEffect(() => {
    if (linkedEventId) {
      document
        .getElementById(`akce-${linkedEventId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [linkedEventId, selectedDay])

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11)
      setYear(year - 1)
    } else {
      setMonth(month - 1)
    }
    setSelectedDay(null)
    setLinkedEventId(null)
  }

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0)
      setYear(year + 1)
    } else {
      setMonth(month + 1)
    }
    setSelectedDay(null)
    setLinkedEventId(null)
  }

  const eventsByDay = useMemo(() => {
    const map: Record<number, Event[]> = {}
    events.forEach((event) => {
      const d = new Date(event.date)
      if (d.getFullYear() === year && d.getMonth() === month) {
        const day = d.getDate()
        if (!map[day]) map[day] = []
        map[day]!.push(event)
      }
    })
    return map
  }, [events, year, month])

  // Auto-select first day with events when month changes, or the day of the event the visitor
  // came from (/calendar?akce=…) once its month is shown.
  useEffect(() => {
    const linked = linkedDay.current
    if (linked) {
      if (linked.year !== year || linked.month !== month) return
      linkedDay.current = null
      setSelectedDay(linked.day)
      return
    }
    const firstEventDay = Object.keys(eventsByDay)
      .map(Number)
      .sort((a, b) => a - b)[0]
    if (firstEventDay) {
      setSelectedDay(firstEventDay)
    }
  }, [eventsByDay, year, month])

  const firstDayOfMonth = new Date(year, month, 1)
  const startDay = (firstDayOfMonth.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const calendarCells: (number | null)[] = []
  for (let i = 0; i < startDay; i++) calendarCells.push(null)
  for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d)

  const selectedEvents = selectedDay ? (eventsByDay[selectedDay] ?? []) : []

  const academicYear =
    month >= 8 ? `${year}/${String(year + 1).slice(2)}` : `${year - 1}/${String(year).slice(2)}`

  return (
    <div className="pt-28 pb-16">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <p className="text-xs font-bold text-on-surface-variant tracking-widest uppercase mb-4">
          {academicYearLabel} {academicYear}
        </p>
        <div className="flex items-center gap-4 mb-10">
          <h1 className="text-4xl md:text-5xl font-black font-headline tracking-tight text-on-surface">
            {MONTH_NAMES[month]} {year}
          </h1>
          <div className="flex gap-1.5 ml-4">
            <button
              onClick={prevMonth}
              aria-label="Předchozí měsíc"
              className="w-9 h-9 flex items-center justify-center bg-white border border-stone-200 rounded-lg hover:bg-surface-container-high hover:border-transparent transition-all active:scale-95"
            >
              <ChevronLeft aria-hidden="true" size={18} />
            </button>
            <button
              onClick={nextMonth}
              aria-label="Další měsíc"
              className="w-9 h-9 flex items-center justify-center bg-white border border-stone-200 rounded-lg hover:bg-surface-container-high hover:border-transparent transition-all active:scale-95"
            >
              <ChevronRight aria-hidden="true" size={18} />
            </button>
          </div>
        </div>

        {/* Two-column layout: Calendar + Event Detail */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Calendar Grid — left column (3/5) */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
              {/* Day headers */}
              <div className="grid grid-cols-7">
                {DAY_NAMES.map((day) => (
                  <div
                    key={day}
                    className="py-3 text-center text-xs font-bold text-on-surface-variant/60 tracking-wider uppercase"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Day cells */}
              <div className="grid grid-cols-7">
                {calendarCells.map((day, i) => {
                  const dayEvents = day !== null ? eventsByDay[day] : undefined
                  const hasEvents = !!dayEvents
                  const isSelected = day !== null && day === selectedDay
                  const isToday =
                    day !== null &&
                    year === now.getFullYear() &&
                    month === now.getMonth() &&
                    day === now.getDate()

                  return (
                    <button
                      key={i}
                      onClick={() => {
                        if (day === null) return
                        setSelectedDay(day === selectedDay ? null : day)
                        setLinkedEventId(null)
                      }}
                      disabled={day === null}
                      className={`relative aspect-square flex flex-col items-center justify-center transition-all
                        ${day === null ? 'cursor-default' : 'cursor-pointer'}
                        ${!isSelected && day !== null ? 'hover:bg-surface-container-low' : ''}
                      `}
                    >
                      {day !== null && (
                        <>
                          <div
                            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all
                              ${isSelected ? 'bg-primary text-on-primary shadow-lg shadow-primary/30' : ''}
                              ${isToday && !isSelected ? 'ring-2 ring-primary/30 text-primary' : ''}
                              ${!isSelected && !isToday ? 'text-on-surface' : ''}
                            `}
                          >
                            <span className="text-sm font-headline font-bold">{day}</span>
                          </div>
                          {hasEvents && !isSelected && (
                            <div className="absolute bottom-1.5 flex gap-0.5">
                              {dayEvents!.slice(0, 3).map((ev) => (
                                <div key={ev.id} className="w-1 h-1 rounded-full bg-primary" />
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Event Detail Panel — right column (2/5) */}
          <div className="lg:col-span-2">
            {selectedDay !== null && selectedEvents.length > 0 ? (
              <div className="space-y-4">
                {selectedEvents.map((event) => {
                  const colorClass =
                    categoryColorMap[event.categoryColor ?? 'orange'] ??
                    'bg-stone-100 text-stone-600'
                  const eventDate = new Date(event.date)
                  const formattedDate = `${eventDate.getDate()}. ${MONTH_NAMES[eventDate.getMonth()]}`
                  const registrationUrl = event.registrationUrl || defaultRegistrationUrl
                  const image = typeof event.image === 'object' ? event.image : null
                  const coverUrl = (url: string) => {
                    if (!coverOrigin || !image?.filename?.startsWith('fb-cover-')) return url

                    const { pathname, search } = new URL(url, coverOrigin)
                    return new URL(`${pathname}${search}`, coverOrigin).href
                  }

                  return (
                    <div
                      key={event.id}
                      id={`akce-${event.id}`}
                      className={`bg-white rounded-2xl shadow-sm border overflow-hidden ${
                        String(event.id) === linkedEventId
                          ? 'border-primary ring-2 ring-primary/30'
                          : 'border-stone-100'
                      }`}
                    >
                      {image?.url && (
                        <img
                          alt={image.alt || event.title}
                          className="w-full aspect-[1.91/1] object-cover"
                          src={coverUrl(image.url)}
                          srcSet={mediaSrcSet(image, coverUrl)}
                          sizes="(min-width: 1024px) 40vw, 100vw"
                          loading="lazy"
                        />
                      )}
                      <div className="p-7">
                        {event.category && (
                          <div
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full ${colorClass} text-[10px] font-bold tracking-widest uppercase mb-4`}
                          >
                            {event.category.toUpperCase()}
                          </div>
                        )}
                        <h3 className="text-2xl font-extrabold font-headline tracking-tight mb-3 leading-tight">
                          {stripEmoji(event.title)}
                        </h3>

                        <p className="text-sm font-bold text-on-surface mb-5">
                          {formattedDate}
                          {event.time ? `, ${event.time}` : ''}
                          {event.location && (
                            <span className="block font-normal text-on-surface-variant">
                              {event.location}
                            </span>
                          )}
                        </p>

                        {event.description && (
                          <p className="text-sm text-on-surface-variant leading-relaxed mb-6 whitespace-pre-line break-words">
                            {stripEmoji(event.description)}
                          </p>
                        )}

                        {registrationUrl && registerButtonLabel && (
                          <a
                            href={registrationUrl}
                            className="hero-gradient text-on-primary w-full py-3.5 rounded-xl font-headline font-extrabold flex items-center justify-center transition-transform hover:-translate-y-0.5 active:scale-[0.98] shadow-lg shadow-primary/20"
                          >
                            {registerButtonLabel}
                          </a>
                        )}
                        {event.facebookEventId && facebookButtonLabel && (
                          <a
                            href={`https://www.facebook.com/events/${event.facebookEventId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${registrationUrl && registerButtonLabel ? 'mt-3 ' : ''}w-full py-3 rounded-xl font-headline font-bold flex items-center justify-center gap-2 border border-stone-200 text-stone-700 hover:text-primary hover:border-primary/40 transition-colors`}
                          >
                            <Facebook aria-hidden="true" size={18} />
                            {facebookButtonLabel}
                          </a>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-7 shadow-sm border border-stone-100 text-center">
                <div className="py-8">
                  <p className="text-on-surface-variant text-sm">
                    {selectedDay
                      ? noEventsText.replace(/\{datum\}/g, `${selectedDay}. ${MONTH_NAMES[month]}`)
                      : selectDayText}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
