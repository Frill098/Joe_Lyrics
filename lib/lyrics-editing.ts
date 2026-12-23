/**
 * Édition des paroles synchronisées (BUG-15) — logique pure, sans React.
 *
 * L'éditeur modifiait les objets ligne en place et utilisait la position comme clé React :
 * insérer une ligne décalait la clé de toutes les suivantes. Chaque ligne porte ici un
 * identifiant stable, et aucune fonction ne modifie la liste qu'elle reçoit.
 */

export interface LyricLine {
  text: string
  /** En secondes, -1 si la ligne n'est pas encore synchronisée */
  timestamp: number
}

export interface EditableLine extends LyricLine {
  /** Identifiant local, stable pendant toute l'édition (clé React) */
  id: number
}

let prochainId = 0
const nouvelId = () => ++prochainId

const ligneVide = (): EditableLine => ({ id: nouvelId(), text: '', timestamp: -1 })

/** Copie éditable : aucun objet n'est partagé avec la liste d'origine */
export function toEditable(lines: readonly LyricLine[]): EditableLine[] {
  if (lines.length === 0) return [ligneVide()]
  return lines.map(line => ({ id: nouvelId(), text: line.text, timestamp: line.timestamp }))
}

/** Lignes à envoyer au serveur, sans les identifiants locaux */
export function fromEditable(lines: readonly EditableLine[]): LyricLine[] {
  return lines.map(({ text, timestamp }) => ({ text, timestamp }))
}

/** Nouvelle liste où seule la ligne visée est remplacée */
export function updateLine(
  lines: readonly EditableLine[],
  id: number,
  patch: Partial<LyricLine>
): EditableLine[] {
  return lines.map(line => (line.id === id ? { ...line, ...patch } : line))
}

/** Nouvelle liste avec une ligne vide insérée après la ligne visée */
export function insertLineAfter(lines: readonly EditableLine[], id: number): EditableLine[] {
  const position = lines.findIndex(line => line.id === id)
  const insertion = position === -1 ? lines.length : position + 1
  return [...lines.slice(0, insertion), ligneVide(), ...lines.slice(insertion)]
}

/** Nouvelle liste sans la ligne visée */
export function removeLine(lines: readonly EditableLine[], id: number): EditableLine[] {
  return lines.filter(line => line.id !== id)
}
