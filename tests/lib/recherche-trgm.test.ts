import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const lire = (f: string) => readFileSync(join(process.cwd(), f), 'utf8')
const migrationTrgm = () => {
  const dossiers = readdirSync(join(process.cwd(), 'prisma', 'migrations'))
  const d = dossiers.find(x => x.includes('recherche'))
  expect(d, 'aucune migration « recherche » trouvée').toBeDefined()
  return lire(join('prisma', 'migrations', d!, 'migration.sql'))
}

/**
 * DB-11 : `contains` se traduit par un ILIKE '%terme%', que les index B-tree classiques
 * ne peuvent pas servir — la table est parcourue entièrement. pg_trgm + index GIN rendent
 * ces recherches indexables.
 */
describe('recherche du catalogue (DB-11)', () => {
  it('la recherche ne fouille plus le texte des paroles', () => {
    const route = lire('app/api/search/route.ts')
    expect(route).not.toContain('lyrics_synchronises')
    expect(route).not.toMatch(/paroles:\s*\{\s*contains/)
  })

  it('la migration active l’extension pg_trgm', () => {
    expect(migrationTrgm()).toMatch(/CREATE EXTENSION IF NOT EXISTS\s+pg_trgm/i)
  })

  it('un index GIN couvre les titres de chansons, d’albums et les noms d’artistes', () => {
    const sql = migrationTrgm()
    for (const cible of ['chanson', 'album', 'artiste']) {
      // Même ligne : ON "<table>" USING gin ("<colonne>" gin_trgm_ops)
      const ligne = sql.split('\n').find(l => l.includes(`ON "${cible}"`) && l.includes('gin_trgm_ops'))
      expect(ligne, `index trigramme manquant pour ${cible}`).toBeDefined()
    }
    expect((sql.match(/USING gin/gi) ?? []).length).toBeGreaterThanOrEqual(3)
  })

  it('n’altère aucune donnée (ajout d’index seulement)', () => {
    expect(migrationTrgm()).not.toMatch(/\bDELETE\b|\bDROP TABLE\b|\bUPDATE\b/i)
  })
})

/**
 * Index créés par du SQL brut mais absents de schema.prisma : Prisma les prend pour une
 * dérive, et la prochaine migration générée par `prisma migrate dev` les supprimerait.
 * Constaté le 23/12 avec `prisma migrate diff` sur la préproduction.
 */
describe('index trigrammes déclarés dans le schéma (DB-11)', () => {
  const schema = lire('prisma/schema.prisma')
  it.each([
    ['titre', 'chanson_titre_trgm_idx'],
    ['titre', 'album_titre_trgm_idx'],
    ['nom', 'artiste_nom_trgm_idx'],
  ])('%s → %s', (champ, nom) => {
    expect(schema).toContain(`@@index([${champ}(ops: raw("gin_trgm_ops"))], type: Gin, map: "${nom}")`)
  })
})
