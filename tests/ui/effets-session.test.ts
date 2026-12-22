import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const lire = (f: string) => readFileSync(join(process.cwd(), f), 'utf8')

/**
 * BUG-21 : la référence de l'objet `session` change à chaque rafraîchissement de session.
 * Un effet qui en dépend se relance inutilement et relance ses requêtes.
 * BUG-22 : sans AbortController, une réponse lente d'un chargement précédent peut écraser
 * un état plus récent (l'utilisateur a changé de page ou de filtre entre-temps).
 */
// `historique/page.tsx` est une simple redirection sans chargement : rien à annuler.
const AVEC_CHARGEMENT = [
  'app/(public)/notifications/page.tsx',
  'app/(public)/settings/page.tsx',
  'components/comments/CommentsList.tsx',
  'components/notifications/NotificationBell.tsx',
]

describe('dépendances d’effet sur la session (BUG-21)', () => {
  it.each(AVEC_CHARGEMENT)('%s ne dépend pas de l’objet session entier', fichier => {
    expect(lire(fichier)).not.toMatch(/\}, \[session\]\)/)
  })
})

describe('réponses obsolètes ignorées (BUG-22)', () => {
  it.each(AVEC_CHARGEMENT)('%s annule ses requêtes en cours', fichier => {
    expect(lire(fichier)).toContain('AbortController')
  })
})
