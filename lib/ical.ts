/** Échappement des textes iCalendar (RFC 5545 §3.3.11) */
export function escapeICalText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

const formatICalDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'

const DEFAULT_DURATION_MS = 2 * 60 * 60 * 1000 // 2 h

export interface IcsEvent {
  id: number
  title: string
  description?: string | null
  location?: string | null
  start: Date
}

/** Fichier .ics d'un événement (lignes séparées par CRLF) */
export function buildEventIcs(event: IcsEvent, now: Date = new Date()): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//JoeLyrics//Events//FR',
    'BEGIN:VEVENT',
    `UID:${event.id}@joelyrics.com`,
    `DTSTAMP:${formatICalDate(now)}`,
    `DTSTART:${formatICalDate(event.start)}`,
    `DTEND:${formatICalDate(new Date(event.start.getTime() + DEFAULT_DURATION_MS))}`,
    `SUMMARY:${escapeICalText(event.title)}`,
    `DESCRIPTION:${escapeICalText(event.description ?? '')}`,
    `LOCATION:${escapeICalText(event.location ?? '')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}
