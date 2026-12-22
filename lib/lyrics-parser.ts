import { safeJsonParse } from '@/lib/safe-storage'
// Parser pour extraire les timestamps des fichiers lyrics

export interface LyricLine {
  timestamp: number // en secondes
  time: string // format [MM:SS]
  text: string
}

export interface ParsedLyrics {
  lines: LyricLine[]
  raw: string
  format: 'lrc' | 'srt' | 'plain'
}

// Parser format LRC (standard karaoke)
// Format: [MM:SS.xx] Texte de la ligne
function parseLRC(content: string): LyricLine[] {
  const lines: LyricLine[] = []
  const lrcRegex = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\](.*)/g

  let match
  while ((match = lrcRegex.exec(content)) !== null) {
    const minutes = parseInt(match[1])
    const seconds = parseInt(match[2])
    const milliseconds = match[3] ? parseInt(match[3].padEnd(3, '0')) : 0
    const text = match[4].trim()

    const timestamp = minutes * 60 + seconds + milliseconds / 1000

    lines.push({
      timestamp,
      time: `[${match[1]}:${match[2]}]`,
      text
    })
  }

  return lines.sort((a, b) => a.timestamp - b.timestamp)
}

// Parser format SRT (sous-titres)
// Format:
// 1
// 00:00:12,000 --> 00:00:15,000
// Texte de la ligne
function parseSRT(content: string): LyricLine[] {
  const lines: LyricLine[] = []
  const blocks = content.split(/\n\s*\n/)

  for (const block of blocks) {
    const blockLines = block.trim().split('\n')
    if (blockLines.length < 3) continue

    const timeMatch = blockLines[1].match(/(\d{2}):(\d{2}):(\d{2}),(\d{3})/)
    if (!timeMatch) continue

    const hours = parseInt(timeMatch[1])
    const minutes = parseInt(timeMatch[2])
    const seconds = parseInt(timeMatch[3])
    const milliseconds = parseInt(timeMatch[4])

    const timestamp = hours * 3600 + minutes * 60 + seconds + milliseconds / 1000
    const text = blockLines.slice(2).join(' ').trim()

    lines.push({
      timestamp,
      time: `[${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}]`,
      text
    })
  }

  return lines.sort((a, b) => a.timestamp - b.timestamp)
}

// Parser format texte simple avec timestamps optionnels
// Format: [MM:SS] Texte, MM:SS Texte, ou texte brut (une ligne = un vers).
// Les lignes vides sont conservées (une seule à la suite) pour garder les strophes.
function parsePlainText(content: string): LyricLine[] {
  const lines: LyricLine[] = []

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim()

    if (!trimmed) {
      const previous = lines[lines.length - 1]
      if (previous && previous.text !== '') {
        lines.push({ timestamp: -1, time: '', text: '' })
      }
      continue
    }

    // Timestamp uniquement en DÉBUT de ligne (« Jean 3:16 ... » reste du texte)
    const match =
      trimmed.match(/^\[(\d{1,2}):(\d{2})\]\s*(.+)$/) ??
      trimmed.match(/^(\d{1,2}):(\d{2})\s+(.+)$/)

    if (match) {
      const minutes = parseInt(match[1])
      const seconds = parseInt(match[2])
      lines.push({
        timestamp: minutes * 60 + seconds,
        time: `[${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}]`,
        text: match[3].trim(),
      })
    } else {
      lines.push({ timestamp: -1, time: '', text: trimmed })
    }
  }

  // Pas de ligne vide finale
  while (lines.length > 0 && lines[lines.length - 1].text === '') {
    lines.pop()
  }

  return lines
}

// Détecter le format et parser
export function parseLyrics(content: string): ParsedLyrics {
  const trimmed = content.trim()

  // Détecter format LRC
  if (/\[\d{2}:\d{2}/.test(trimmed)) {
    return {
      lines: parseLRC(trimmed),
      raw: trimmed,
      format: 'lrc'
    }
  }

  // Détecter format SRT
  if (/\d{2}:\d{2}:\d{2},\d{3}\s*-->\s*\d{2}:\d{2}:\d{2},\d{3}/.test(trimmed)) {
    return {
      lines: parseSRT(trimmed),
      raw: trimmed,
      format: 'srt'
    }
  }

  // Format texte simple
  return {
    lines: parsePlainText(trimmed),
    raw: trimmed,
    format: 'plain'
  }
}

// Convertir en format JSON pour stockage DB
export function lyricsToJSON(parsed: ParsedLyrics): string {
  return JSON.stringify(parsed.lines)
}

// Parser depuis JSON stocké en DB
export function lyricsFromJSON(json: string): LyricLine[] {
  try {
    const parsed: unknown = JSON.parse(json)
    return Array.isArray(parsed) ? parsed.filter(isLyricLine) : []
  } catch {
    return []
  }
}

function isLyricLine(value: unknown): value is LyricLine {
  if (typeof value !== 'object' || value === null) return false
  const line = value as Record<string, unknown>
  return typeof line.text === 'string' && typeof line.timestamp === 'number'
}

/**
 * Lit les paroles stockées en base, quel que soit leur format historique :
 * JSON (format actuel) ou texte LRC / brut (ancien format).
 */
export function readStoredLyrics(raw: string | null | undefined): LyricLine[] {
  if (!raw || !raw.trim()) return []
  const trimmed = raw.trim()
  if (trimmed.startsWith('[') && !/^\[\d{1,2}:\d{2}/.test(trimmed)) {
    const fromJson = lyricsFromJSON(trimmed)
    if (fromJson.length > 0) {
      return fromJson.map(line => ({ ...line, time: line.time ?? formatLrcTime(line.timestamp) }))
    }

    // ERR-09 : distinguer deux cas.
    // - JSON *syntaxiquement cassé* : rien n'est récupérable, on le signale et on s'arrête,
    //   sinon le texte brut du JSON s'afficherait comme une parole.
    // - JSON valide mais de forme inattendue (ex. [{"foo":1}]) : on laisse le repli texte
    //   brut opérer, comportement historique d'un contenu écrit à la main.
    if (safeJsonParse(trimmed) === null) {
      // Le texte n'est pas journalisé en entier (volume) : juste un extrait pour le retrouver.
      console.warn(
        `[paroles] JSON illisible (${trimmed.length} caractères), début : ${JSON.stringify(trimmed.slice(0, 40))}`
      )
      return []
    }
  }

  const lines = parseLyrics(trimmed).lines

  // ERR-09 : du contenu était stocké mais rien n'a pu en être tiré, ni en JSON ni en LRC.
  // La page afficherait des paroles vides sans que personne ne sache que la donnée est cassée.
  // Le texte lui-même n'est pas journalisé (volume), seulement un extrait pour la retrouver.
  if (lines.length === 0) {
    console.warn(
      `[paroles] Contenu stocké illisible (${trimmed.length} caractères), début : ${JSON.stringify(trimmed.slice(0, 40))}`
    )
  }

  return lines
}

/** Formate un timestamp en secondes au format « [MM:SS] » (vide si non synchronisé) */
export function formatLrcTime(timestamp: number): string {
  if (timestamp < 0) return ''
  const total = Math.floor(timestamp)
  return `[${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}]`
}

// Trouver la ligne active selon le temps de lecture
export function getActiveLyricLine(
  lines: LyricLine[],
  currentTime: number
): number {
  if (!lines.length) return -1

  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].timestamp !== -1 && currentTime >= lines[i].timestamp) {
      return i
    }
  }

  return -1
}

// Générer un fichier LRC depuis les lignes (centièmes de seconde inclus)
export function generateLRCFile(lines: LyricLine[]): string {
  return lines
    .filter(line => line.timestamp !== -1)
    .map(line => {
      const minutes = Math.floor(line.timestamp / 60)
      const seconds = line.timestamp - minutes * 60
      const stamp = `${String(minutes).padStart(2, '0')}:${seconds.toFixed(2).padStart(5, '0')}`
      return `[${stamp}] ${line.text}`
    })
    .join('\n')
}
