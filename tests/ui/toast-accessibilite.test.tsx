import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const provider = readFileSync(join(process.cwd(), 'components/ui/ToastProvider.tsx'), 'utf8')
const toast = readFileSync(join(process.cwd(), 'components/ui/Toast.tsx'), 'utf8')

/**
 * BUG-24 / A11Y-07 : les toasts sont insérés dans le DOM après le chargement. Sans région
 * « live » déclarée à l'avance sur le conteneur, un lecteur d'écran peut ne pas les annoncer :
 * le rôle porté par un élément ajouté après coup ne suffit pas toujours.
 */
describe('annonce des toasts aux lecteurs d’écran (BUG-24, A11Y-07)', () => {
  it('le conteneur est une région live déclarée à l’avance', () => {
    expect(provider).toMatch(/aria-live=/)
  })

  it('les annonces sont polies (elles n’interrompent pas la lecture en cours)', () => {
    expect(provider).toMatch(/aria-live="polite"/)
  })

  it('chaque toast est annoncé en entier, pas mot à mot', () => {
    expect(provider).toMatch(/aria-atomic/)
  })

  it('une erreur est annoncée comme une alerte, le reste comme un statut', () => {
    expect(toast).toContain('"alert"')
    expect(toast).toContain('"status"')
  })

  it('la durée reste réglable par toast', () => {
    expect(toast).toContain('toast.duration ??')
  })
})
