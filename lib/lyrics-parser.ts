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

// Parser format texte simple avec timestamps
// Format: [MM:SS] Texte ou MM:SS Texte
function parsePlainText(content: string): LyricLine[] {
  const lines: LyricLine[] = []
  const textLines = content.split('\n')

  for (const line of textLines) {
    const trimmed = line.trim()
    if (!trimmed) continue

    // Format [MM:SS] Texte
    let match = trimmed.match(/\[(\d{1,2}):(\d{2})\]\s*(.+)/)
    if (!match) {
      // Format MM:SS Texte
      match = trimmed.match(/(\d{1,2}):(\d{2})\s+(.+)/)
    }

    if (match) {
      const minutes = parseInt(match[1])
      const seconds = parseInt(match[2])
      const text = match[3].trim()

      const timestamp = minutes * 60 + seconds

      lines.push({
        timestamp,
        time: `[${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}]`,
        text
      })
    } else if (trimmed) {
      // Ligne sans timestamp (on garde quand même)
      lines.push({
        timestamp: -1,
        time: '',
        text: trimmed
      })
    }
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
    return JSON.parse(json)
  } catch {
    return []
  }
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

// Générer un fichier LRC depuis les lignes
export function generateLRCFile(lines: LyricLine[]): string {
  return lines
    .filter(line => line.timestamp !== -1)
    .map(line => `${line.time} ${line.text}`)
    .join('\n')
}
