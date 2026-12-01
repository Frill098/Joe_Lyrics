import { z } from 'zod'

/**
 * Variables d'environnement du serveur, validées au démarrage (instrumentation.ts).
 * Une variable manquante ou invalide arrête le serveur avec la liste des noms en cause
 * (jamais leur valeur).
 */

// Une chaîne vide (« FOO= » dans un .env) compte comme absente
const optionalString = z.preprocess(v => (v === '' ? undefined : v), z.string().optional())
const required = z.preprocess(v => (v === '' ? undefined : v), z.string({ error: 'requise' }).min(1))
const requiredUrl = z.preprocess(v => (v === '' ? undefined : v), z.url({ error: 'URL requise' }))
const optionalUrl = z.preprocess(v => (v === '' ? undefined : v), z.url().optional())

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

    // Base de données (DIRECT_URL devient obligatoire avec DB-01, Lot 5)
    DATABASE_URL: required,
    DIRECT_URL: optionalString,
    DATABASE_URL_POOLER: optionalString,

    // Authentification
    NEXTAUTH_SECRET: z.preprocess(v => (v === '' ? undefined : v), z.string({ error: 'requise' }).min(32, 'au moins 32 caractères')),
    NEXTAUTH_URL: requiredUrl,

    // URL publique (SEO, liens des emails) : obligatoire en production
    NEXT_PUBLIC_SITE_URL: optionalUrl,

    // Supabase
    NEXT_PUBLIC_SUPABASE_URL: requiredUrl,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: required,
    SUPABASE_SERVICE_ROLE_KEY: required,

    // Emails (Resend) et limitation de débit (Upstash) : obligatoires en production
    RESEND_API_KEY: optionalString,
    EMAIL_FROM: optionalString,
    UPSTASH_REDIS_REST_URL: optionalUrl,
    UPSTASH_REDIS_REST_TOKEN: optionalString,

    // Facultatives
    NEWS_API_URL: optionalUrl,
    NEWS_API_KEY: optionalString,
    SENTRY_DSN: optionalUrl,
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== 'production') return
    const requiredInProduction = [
      'NEXT_PUBLIC_SITE_URL',
      'RESEND_API_KEY',
      'EMAIL_FROM',
      'UPSTASH_REDIS_REST_URL',
      'UPSTASH_REDIS_REST_TOKEN',
    ] as const
    for (const key of requiredInProduction) {
      if (!env[key]) ctx.addIssue({ code: 'custom', path: [key], message: 'requise en production' })
    }
  })

export type Env = z.infer<typeof envSchema>

export type ParseEnvResult =
  | { success: true; data: Env }
  | { success: false; missing: string[]; message: string }

/** Valide un objet d'environnement (pur : testable sans toucher à process.env) */
export function parseEnv(source: Record<string, string | undefined>): ParseEnvResult {
  const result = envSchema.safeParse(source)
  if (result.success) return { success: true, data: result.data }

  const problems = result.error.issues.map(issue => ({ key: String(issue.path[0] ?? '?'), reason: issue.message }))
  const missing = [...new Set(problems.map(p => p.key))]
  const message =
    'Configuration invalide — variables d\'environnement à corriger :\n' +
    problems.map(p => `  - ${p.key} : ${p.reason}`).join('\n') +
    '\nVoir .env.example.'
  return { success: false, missing, message }
}

let cached: Env | null = null

/** Environnement validé ; lève une erreur lisible si la configuration est incomplète */
export function getEnv(): Env {
  if (cached) return cached
  const result = parseEnv(process.env)
  if (!result.success) throw new Error(result.message)
  cached = result.data
  return cached
}
