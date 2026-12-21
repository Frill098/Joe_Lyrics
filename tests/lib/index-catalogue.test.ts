import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const schema = readFileSync(join(process.cwd(), 'prisma', 'schema.prisma'), 'utf8')
const bloc = (modele: string) => {
  const debut = schema.indexOf(`model ${modele} {`)
  return schema.slice(debut, schema.indexOf('\n}', debut))
}

/**
 * DB-05 : PostgreSQL ne crée pas d'index sur les clés étrangères. Sans eux, la table
 * `ecoute` (la plus volumineuse à terme) est parcourue entièrement à chaque tri par
 * popularité. Liste issue de la section 10.2 de l'audit.
 */
const INDEX_ATTENDUS: [string, string][] = [
  ['Chanson', '[id_artiste]'],
  ['Chanson', '[id_album]'],
  ['Chanson', '[est_single]'],
  ['Album', '[id_artiste]'],
  ['Commentaire', '[id_chanson, date_commentaire]'],
  ['Commentaire', '[id_utilisateur]'],
  ['Ecoute', '[id_chanson]'],
  ['Ecoute', '[id_utilisateur, date_ecoute]'],
  ['Ecoute', '[date_ecoute]'],
  ['Article', '[date_publication]'],
  ['Abonnement', '[id_artiste]'],
  ['Playlist', '[id_utilisateur]'],
  ['PlaylistChanson', '[id_chanson]'],
  ['Evenement', '[date_evenement]'],
]

describe('index du catalogue (DB-05)', () => {
  it.each(INDEX_ATTENDUS)('%s a un index sur %s', (modele, champs) => {
    const attendu = `@@index(${champs})`
    expect(bloc(modele), `${modele} : ${attendu} manquant`).toContain(attendu)
  })

  it('une seule migration ajoute les index (demandé par le plan)', () => {
    const dossiers = readdirSync(join(process.cwd(), 'prisma', 'migrations'))
    const migrations = dossiers.filter(d => d.includes('index'))
    expect(migrations).toHaveLength(1)

    const sql = readFileSync(join(process.cwd(), 'prisma', 'migrations', migrations[0], 'migration.sql'), 'utf8')
    expect((sql.match(/CREATE INDEX/gi) ?? []).length).toBe(INDEX_ATTENDUS.length)
  })

  it('n’utilise pas CONCURRENTLY (interdit dans la transaction de Prisma)', () => {
    const dossiers = readdirSync(join(process.cwd(), 'prisma', 'migrations'))
    const migration = dossiers.find(d => d.includes('index'))!
    const sql = readFileSync(join(process.cwd(), 'prisma', 'migrations', migration, 'migration.sql'), 'utf8')
    // PostgreSQL refuse CREATE INDEX CONCURRENTLY dans une transaction, et Prisma
    // enveloppe chaque migration dans une transaction : la migration échouerait.
    expect(sql).not.toMatch(/CONCURRENTLY/i)
  })

  it('n’ajoute aucune colonne ni contrainte (ajout d’index seulement)', () => {
    const dossiers = readdirSync(join(process.cwd(), 'prisma', 'migrations'))
    const migration = dossiers.find(d => d.includes('index'))!
    const sql = readFileSync(join(process.cwd(), 'prisma', 'migrations', migration, 'migration.sql'), 'utf8')
    expect(sql).not.toMatch(/DROP|ALTER TABLE|DELETE/i)
  })
})
