/** Fuseau de l'audience principale (Bénin, UTC+1) */
const TIME_ZONE = 'Africa/Porto-Novo'

const hourFormatter = new Intl.DateTimeFormat('fr-FR', { timeZone: TIME_ZONE, hour: 'numeric', hourCycle: 'h23' })
const weekdayFormatter = new Intl.DateTimeFormat('fr-FR', { timeZone: TIME_ZONE, weekday: 'long' })

export interface Greeting {
  /** « Bonjour, Godpeace » / « Bonsoir, bienvenue » */
  title: string
  /** « mardi soir » */
  subtitle: string
}

function partOfDay(hour: number): string {
  if (hour >= 5 && hour < 12) return 'matin'
  if (hour >= 12 && hour < 17) return 'après-midi'
  if (hour >= 17 && hour < 22) return 'soir'
  return 'nuit'
}

/** Salutation de l'accueil, à l'heure du Bénin ; prénom = premier mot du nom */
export function getGreeting(now: Date, fullName: string | null | undefined): Greeting {
  const hour = Number(hourFormatter.formatToParts(now).find(part => part.type === 'hour')?.value ?? 0)
  const salutation = hour >= 5 && hour < 17 ? 'Bonjour' : 'Bonsoir'
  const firstName = fullName?.trim().split(/\s+/)[0]
  return {
    title: `${salutation}, ${firstName || 'bienvenue'}`,
    subtitle: `${weekdayFormatter.format(now)} ${partOfDay(hour)}`,
  }
}
