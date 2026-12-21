import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const lire = (f: string) => readFileSync(join(process.cwd(), f), 'utf8')

/**
 * PERF-05 : recharts est une grosse bibliothèque qui ne sert que sur l'onglet Statistiques.
 * Importée statiquement, elle était incluse dans le bundle de /admin pour tous les onglets,
 * y compris ceux qui n'affichent aucun graphique.
 */
describe('chargement des graphiques de l’admin (PERF-05)', () => {
  it('recharts n’est pas importé statiquement par la page admin', () => {
    const page = lire('app/(admin)/admin/page.tsx')
    expect(page).not.toMatch(/^import .*from 'recharts'/m)
  })

  it('l’onglet Statistiques est chargé à la demande', () => {
    const page = lire('app/(admin)/admin/page.tsx')
    // next/dynamic : le code des graphiques n'arrive qu'à l'ouverture de l'onglet
    expect(page).toContain('dynamic(')
    expect(page).toMatch(/dynamic\(\s*\(\)\s*=>\s*import\(['"]@\/components\/admin\/StatsTab['"]\)/)
  })

  it('le composant des graphiques reste le seul à connaître recharts', () => {
    // On ne disperse pas les imports de recharts dans d'autres composants
    const fichiers = ['components/admin/HistoriqueTab.tsx', 'components/admin/ParametresTab.tsx']
    for (const f of fichiers) expect(lire(f)).not.toContain('recharts')
  })
})
