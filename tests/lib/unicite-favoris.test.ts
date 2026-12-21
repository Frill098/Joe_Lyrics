import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const schema = readFileSync(join(process.cwd(), 'prisma', 'schema.prisma'), 'utf8')
const bloc = (modele: string) => {
  const debut = schema.indexOf(`model ${modele} {`)
  return schema.slice(debut, schema.indexOf('\n}', debut))
}

/**
 * DB-04 : sans contrainte d'unicité, deux clics rapides créent deux favoris identiques
 * (la vérification findFirst + create n'est pas atomique). La base doit refuser le doublon ;
 * la route le traduit en 409.
 */
describe('unicité des favoris et abonnements (DB-04)', () => {
  it('un utilisateur ne peut avoir deux fois le même favori', () => {
    expect(bloc('Favori')).toMatch(/@@unique\(\[id_utilisateur,\s*type_cible,\s*id_cible\]\)/)
  })

  it('un utilisateur ne peut s’abonner deux fois au même artiste', () => {
    expect(bloc('Abonnement')).toMatch(/@@unique\(\[id_utilisateur,\s*id_artiste\]\)/)
  })

  it('une migration dédoublonne avant de poser la contrainte', () => {
    const dossiers = readdirSync(join(process.cwd(), 'prisma', 'migrations'))
    const migration = dossiers.find(d => d.includes('unicite'))
    expect(migration, 'aucune migration « unicite » trouvée').toBeDefined()

    const sql = readFileSync(join(process.cwd(), 'prisma', 'migrations', migration!, 'migration.sql'), 'utf8')
    // Le dédoublonnage doit précéder la contrainte, sinon la migration échoue sur les doublons existants
    expect(sql).toMatch(/DELETE FROM/i)
    expect(sql).toMatch(/CREATE UNIQUE INDEX|ADD CONSTRAINT/i)
    expect(sql.search(/DELETE FROM/i)).toBeLessThan(sql.search(/CREATE UNIQUE INDEX|ADD CONSTRAINT/i))
  })

  it('les deux routes traduisent le doublon en 409 (P2002)', () => {
    for (const route of ['app/api/favoris/route.ts', 'app/api/abonnements/route.ts']) {
      const code = readFileSync(join(process.cwd(), route), 'utf8')
      expect(code, `${route} ne gère pas P2002`).toContain('P2002')
    }
  })
})
