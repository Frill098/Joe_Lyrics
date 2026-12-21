interface Line {
  timestamp: number
  text: string
}

export type IndexedLine<L extends Line> = L & { index: number }

/**
 * Regroupe les paroles en strophes (séparées par une ou plusieurs lignes vides).
 * Chaque ligne garde son index dans la liste d'origine (pour la ligne active).
 */
export function splitStanzas<L extends Line>(lines: readonly L[]): IndexedLine<L>[][] {
  const stanzas: IndexedLine<L>[][] = []
  let current: IndexedLine<L>[] = []
  lines.forEach((line, index) => {
    if (line.text.trim() === '') {
      if (current.length) stanzas.push(current)
      current = []
      return
    }
    current.push({ ...line, index })
  })
  if (current.length) stanzas.push(current)
  return stanzas
}
