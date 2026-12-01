import 'server-only'
import { createHash } from 'node:crypto'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { apiError } from '@/lib/api-response'

/**
 * Limitation de débit (SEC-07).
 * Production : Upstash Redis (partagé entre toutes les instances serverless).
 * Développement / tests : repli en mémoire (une seule instance).
 */

export interface RateLimitRule {
  prefix: string
  limit: number
  windowSeconds: number
}

export interface RateLimitResult {
  allowed: boolean
  retryAfterSeconds: number
}

const MINUTE = 60
const HOUR = 60 * MINUTE

export const RATE_LIMITS = {
  loginIp: { prefix: 'login-ip', limit: 20, windowSeconds: 15 * MINUTE },
  loginEmail: { prefix: 'login-email', limit: 5, windowSeconds: 15 * MINUTE },
  register: { prefix: 'register-ip', limit: 5, windowSeconds: HOUR },
  forgotPasswordIp: { prefix: 'forgot-ip', limit: 10, windowSeconds: HOUR },
  forgotPasswordEmail: { prefix: 'forgot-email', limit: 3, windowSeconds: HOUR },
  comment: { prefix: 'comment-user', limit: 10, windowSeconds: 10 * MINUTE },
  listen: { prefix: 'listen-user', limit: 120, windowSeconds: 10 * MINUTE },
  search: { prefix: 'search-ip', limit: 60, windowSeconds: MINUTE },
  verificationEmail: { prefix: 'verify-user', limit: 3, windowSeconds: HOUR },
} as const satisfies Record<string, RateLimitRule>

export interface RateLimitStore {
  hit(key: string, rule: RateLimitRule): Promise<RateLimitResult>
}

/** Clé non réversible : aucune adresse email ni IP en clair dans Redis */
function storageKey(rule: RateLimitRule, identifier: string): string {
  const digest = createHash('sha256').update(identifier.trim().toLowerCase()).digest('hex').slice(0, 32)
  return `${rule.prefix}:${digest}`
}

const MEMORY_PRUNE_THRESHOLD = 10_000

/** Fenêtre glissante en mémoire (développement, tests) */
export function createMemoryStore(now: () => number = Date.now): RateLimitStore {
  const hits = new Map<string, number[]>()

  const prune = (current: number) => {
    for (const [key, timestamps] of hits) {
      if (timestamps.every(t => t <= current - HOUR * 1000)) hits.delete(key)
    }
  }

  return {
    async hit(key, rule) {
      const current = now()
      const windowMs = rule.windowSeconds * 1000
      const recent = (hits.get(key) ?? []).filter(t => t > current - windowMs)

      if (recent.length >= rule.limit) {
        hits.set(key, recent)
        return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((recent[0] + windowMs - current) / 1000)) }
      }

      hits.set(key, [...recent, current])
      if (hits.size > MEMORY_PRUNE_THRESHOLD) prune(current)
      return { allowed: true, retryAfterSeconds: 0 }
    },
  }
}

/** Upstash : un limiteur par règle, créé à la demande */
function createUpstashStore(url: string, token: string): RateLimitStore {
  const redis = new Redis({ url, token })
  const limiters = new Map<string, Ratelimit>()

  const limiterFor = (rule: RateLimitRule) => {
    let limiter = limiters.get(rule.prefix)
    if (!limiter) {
      limiter = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(rule.limit, `${rule.windowSeconds} s`),
        prefix: `joelyrics:rl:${rule.prefix}`,
      })
      limiters.set(rule.prefix, limiter)
    }
    return limiter
  }

  return {
    async hit(key, rule) {
      const { success, reset } = await limiterFor(rule).limit(key)
      return { allowed: success, retryAfterSeconds: success ? 0 : Math.max(1, Math.ceil((reset - Date.now()) / 1000)) }
    },
  }
}

let defaultStore: RateLimitStore | null = null

function getDefaultStore(): RateLimitStore {
  if (!defaultStore) {
    const url = process.env.UPSTASH_REDIS_REST_URL
    const token = process.env.UPSTASH_REDIS_REST_TOKEN
    defaultStore = url && token ? createUpstashStore(url, token) : createMemoryStore()
  }
  return defaultStore
}

/**
 * Compte une tentative pour `identifier` (IP, email ou id utilisateur).
 * Si Redis est injoignable, la requête est autorisée (disponibilité d'abord) et l'incident est journalisé.
 */
export async function checkRateLimit(
  rule: RateLimitRule,
  identifier: string,
  store: RateLimitStore = getDefaultStore()
): Promise<RateLimitResult> {
  try {
    return await store.hit(storageKey(rule, identifier), rule)
  } catch (error) {
    console.error(`[rate-limit] ${rule.prefix} indisponible, requête autorisée:`, error)
    return { allowed: true, retryAfterSeconds: 0 }
  }
}

type HeaderBag = Headers | Record<string, string | string[] | undefined>

const headerValue = (headers: HeaderBag, name: string): string | undefined => {
  if (headers instanceof Headers) return headers.get(name) ?? undefined
  const value = headers[name]
  return Array.isArray(value) ? value[0] : value
}

/** IP du client derrière le proxy Vercel (première adresse de x-forwarded-for) */
export function getClientIp(headers: HeaderBag): string {
  const forwarded = headerValue(headers, 'x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || headerValue(headers, 'x-real-ip')?.trim() || 'inconnue'
}

/** Message français pour un délai d'attente */
export function retryMessage(retryAfterSeconds: number): string {
  const minutes = Math.ceil(retryAfterSeconds / MINUTE)
  const delay = retryAfterSeconds < MINUTE ? `${retryAfterSeconds} s` : `${minutes} min`
  return `Trop de tentatives. Réessayez dans ${delay}.`
}

/** Réponse 429 standard */
export function tooManyRequests(retryAfterSeconds: number) {
  const response = apiError(retryMessage(retryAfterSeconds), 429)
  response.headers.set('Retry-After', String(retryAfterSeconds))
  return response
}
