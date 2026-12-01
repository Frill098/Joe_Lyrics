import { describe, it, expect } from 'vitest'
import { escapeICalText, buildEventIcs } from '@/lib/ical'

describe('escapeICalText (RFC 5545)', () => {
  it('échappe antislash, point-virgule, virgule et retours à la ligne', () => {
    expect(escapeICalText('a,b;c\\d\ne')).toBe('a\\,b\\;c\\\\d\\ne')
    expect(escapeICalText('l1\r\nl2')).toBe('l1\\nl2')
  })
})

describe('buildEventIcs', () => {
  const event = {
    id: 4,
    title: 'Veillée, louange; adoration',
    description: 'Ligne 1\nLigne 2',
    location: 'Cotonou, Bénin',
    start: new Date('2026-12-24T18:00:00Z'),
  }
  const ics = buildEventIcs(event, new Date('2026-12-01T10:00:00Z'))

  it('produit des lignes CRLF et des dates UTC au format iCal', () => {
    expect(ics.split('\r\n')[0]).toBe('BEGIN:VCALENDAR')
    expect(ics).toContain('DTSTART:20261224T180000Z')
    expect(ics).toContain('DTEND:20261224T200000Z')
  })

  it('un titre contenant une virgule ou un point-virgule ne casse pas les champs', () => {
    expect(ics).toContain('SUMMARY:Veillée\\, louange\\; adoration')
    expect(ics).toContain('DESCRIPTION:Ligne 1\\nLigne 2')
    expect(ics).toContain('LOCATION:Cotonou\\, Bénin')
  })

  it('supporte description et lieu absents', () => {
    expect(buildEventIcs({ ...event, description: null, location: undefined })).toContain('DESCRIPTION:\r\n')
  })
})
