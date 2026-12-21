import 'server-only'
import { cache } from 'react'
import { prisma } from '@/lib/prisma'

export interface PublicSiteSettings {
  contactEmail: string | null
  socials: { network: 'facebook' | 'instagram' | 'youtube'; url: string }[]
}

const SOCIAL_KEYS = {
  lien_facebook: 'facebook',
  lien_instagram: 'instagram',
  lien_youtube: 'youtube',
} as const

/** N'accepte que des URL http(s) : pas de « javascript: » injecté depuis l'admin */
function safeHttpUrl(value: string): string | null {
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Paramètres publics du site, lus en base (Admin → Paramètres).
 * En cas d'erreur, le site s'affiche simplement sans ces liens.
 */
export const getPublicSiteSettings = cache(async (): Promise<PublicSiteSettings> => {
  try {
    const rows = await prisma.parametre.findMany({
      where: { cle: { in: ['contact_email', ...Object.keys(SOCIAL_KEYS)] } },
      select: { cle: true, valeur: true },
    })
    const byKey = new Map(rows.map(r => [r.cle, r.valeur.trim()]))

    const email = byKey.get('contact_email') ?? ''
    const socials = Object.entries(SOCIAL_KEYS).flatMap(([key, network]) => {
      const url = safeHttpUrl(byKey.get(key) ?? '')
      return url ? [{ network, url }] : []
    })

    return { contactEmail: EMAIL_PATTERN.test(email) ? email : null, socials }
  } catch (error) {
    console.error('[paramètres] Lecture impossible:', error)
    return { contactEmail: null, socials: [] }
  }
})
