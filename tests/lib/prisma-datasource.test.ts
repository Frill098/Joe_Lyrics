import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const schema = readFileSync(join(process.cwd(), 'prisma', 'schema.prisma'), 'utf8')
const prismaClient = readFileSync(join(process.cwd(), 'lib', 'prisma.ts'), 'utf8')
const envExample = readFileSync(join(process.cwd(), '.env.example'), 'utf8')

/**
 * DB-01 : l'application se connecte par le pooler (DATABASE_URL) et Prisma migre par la
 * connexion directe (DIRECT_URL). Le choix de l'URL appartient au schéma, pas au client :
 * une surcharge dans lib/prisma.ts contourne directUrl et casse les migrations.
 */
describe('source de données Prisma (DB-01)', () => {
  it('le schéma déclare url et directUrl', () => {
    const debut = schema.indexOf('datasource db')
    const datasource = schema.slice(debut, schema.indexOf('}', debut))
    expect(datasource).toMatch(/^\s*url\s*=\s*env\("DATABASE_URL"\)/m)
    expect(datasource).toMatch(/^\s*directUrl\s*=\s*env\("DIRECT_URL"\)/m)
  })

  it('le client ne choisit plus l’URL lui-même', () => {
    // Commentaires retirés : ils expliquent précisément pourquoi on ne surcharge pas l'URL.
    const code = prismaClient.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
    expect(code).not.toContain('datasources')
    expect(code).not.toContain('DATABASE_URL_POOLER')
    expect(code).toContain('new PrismaClient()')
  })

  it('le singleton de développement est conservé (pas de connexions en fuite)', () => {
    expect(prismaClient).toContain('globalForPrisma')
  })

  it('.env.example documente les deux variables et leurs ports', () => {
    expect(envExample).toMatch(/^DATABASE_URL=/m)
    expect(envExample).toMatch(/^DIRECT_URL=/m)
    expect(envExample).toContain('6543')
    expect(envExample).toContain('pgbouncer=true')
  })

  // .env.example seul ne suffisait pas : la variable subsistait dans lib/env.ts et
  // scripts/check-config.ts, où ce test ne regardait pas.
  it('DATABASE_URL_POOLER n’est plus référencée dans le code actif', () => {
    const fichiers = ['.env.example', 'lib/env.ts', 'lib/prisma.ts', 'scripts/check-config.ts']
    for (const fichier of fichiers) {
      const contenu = readFileSync(join(process.cwd(), fichier), 'utf8')
      expect(contenu, `${fichier} référence encore DATABASE_URL_POOLER`).not.toContain('DATABASE_URL_POOLER')
    }
  })

  it('DIRECT_URL est obligatoire au démarrage (migrations impossibles sans elle)', () => {
    const env = readFileSync(join(process.cwd(), 'lib', 'env.ts'), 'utf8')
    expect(env).toMatch(/DIRECT_URL:\s*required/)
  })
})
