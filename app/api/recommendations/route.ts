import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiSuccess, apiError } from '@/lib/api-response'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/recommendations - Recommandations personnalisées (AUTH REQUIRED)
// Algorithme : artistes les plus écoutés/aimés → chansons non encore écoutées de ces artistes
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const limit = Math.min(20, Math.max(1, parseInt(new URL(request.url).searchParams.get('limit') ?? '12')))

    if (!session?.user?.id) {
      // Utilisateur non connecté : retourner les chansons les plus écoutées globalement
      const popular = await prisma.chanson.findMany({
        where: { youtube_url: { not: null } },
        include: {
          artiste: { select: { nom: true, slug: true } },
          album: { select: { titre: true, couverture: true } },
          _count: { select: { ecoutes: true } }
        },
        orderBy: { ecoutes: { _count: 'desc' } },
        take: limit
      })
      return apiSuccess({ chansons: popular, type: 'popular' })
    }

    const userId = parseInt(session.user.id)

    // 1. Récupérer les artistes les plus présents dans l'historique (30 derniers jours)
    const since30days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

    const [ecoutesRecentes, favorisArtistes, chansonsEcoutees] = await Promise.all([
      // Écoutes récentes avec l'artiste
      prisma.ecoute.findMany({
        where: { id_utilisateur: userId, date_ecoute: { gte: since30days } },
        include: { chanson: { select: { id_artiste: true, id_chanson: true } } },
        orderBy: { date_ecoute: 'desc' },
        take: 100
      }),
      // Artistes en favoris
      prisma.favori.findMany({
        where: { id_utilisateur: userId, type_cible: 'artiste' },
        select: { id_cible: true }
      }),
      // IDs des chansons déjà écoutées (pour les exclure)
      prisma.ecoute.findMany({
        where: { id_utilisateur: userId },
        select: { id_chanson: true },
        distinct: ['id_chanson']
      })
    ])

    // 2. Scorer les artistes
    const artisteScores = new Map<number, number>()

    ecoutesRecentes.forEach(e => {
      const id = e.chanson.id_artiste
      artisteScores.set(id, (artisteScores.get(id) ?? 0) + 1)
    })
    favorisArtistes.forEach(f => {
      // Les artistes favoris ont un bonus x3
      artisteScores.set(f.id_cible, (artisteScores.get(f.id_cible) ?? 0) + 3)
    })

    const ecouteeIds = new Set(chansonsEcoutees.map(e => e.id_chanson))

    // 3. Prendre les top artistes (max 5)
    const topArtistes = Array.from(artisteScores.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id]) => id)

    if (topArtistes.length === 0) {
      // Pas d'historique : retourner les plus populaires
      const popular = await prisma.chanson.findMany({
        where: { youtube_url: { not: null } },
        include: {
          artiste: { select: { nom: true, slug: true } },
          album: { select: { titre: true, couverture: true } },
          _count: { select: { ecoutes: true } }
        },
        orderBy: { ecoutes: { _count: 'desc' } },
        take: limit
      })
      return apiSuccess({ chansons: popular, type: 'popular' })
    }

    // 4. Récupérer des chansons non écoutées de ces artistes
    const recommended = await prisma.chanson.findMany({
      where: {
        id_artiste: { in: topArtistes },
        id_chanson: { notIn: Array.from(ecouteeIds) },
        youtube_url: { not: null }
      },
      include: {
        artiste: { select: { nom: true, slug: true } },
        album: { select: { titre: true, couverture: true } },
        _count: { select: { ecoutes: true } }
      },
      take: limit,
      orderBy: { ecoutes: { _count: 'desc' } }
    })

    // 5. Compléter avec des populaires si pas assez de résultats
    if (recommended.length < limit) {
      const extra = await prisma.chanson.findMany({
        where: {
          id_chanson: { notIn: [...Array.from(ecouteeIds), ...recommended.map(c => c.id_chanson)] },
          youtube_url: { not: null }
        },
        include: {
          artiste: { select: { nom: true, slug: true } },
          album: { select: { titre: true, couverture: true } },
          _count: { select: { ecoutes: true } }
        },
        take: limit - recommended.length,
        orderBy: { ecoutes: { _count: 'desc' } }
      })
      recommended.push(...extra)
    }

    return apiSuccess({ chansons: recommended, type: 'personalized' })
  } catch (error) {
    console.error('Erreur GET /api/recommendations:', error)
    return apiError('Erreur lors de la génération des recommandations', 500)
  }
}
