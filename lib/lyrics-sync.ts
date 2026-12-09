/** Ligne de paroles : horodatage en secondes, -1 si la ligne n'est pas synchronisée */
interface TimedLine {
  timestamp: number
}

/**
 * Index de la ligne en cours de lecture : la dernière ligne synchronisée déjà atteinte.
 * -1 avant la première ligne ou pour des paroles sans horodatage.
 */
export function findActiveLine<L extends TimedLine>(lines: readonly L[], time: number): number {
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].timestamp !== -1 && time >= lines[i].timestamp) return i
  }
  return -1
}

/** Les paroles suivent-elles la musique (au moins une ligne horodatée) ? */
export function isSynchronized<L extends TimedLine>(lines: readonly L[]): boolean {
  return lines.some(line => line.timestamp !== -1)
}
