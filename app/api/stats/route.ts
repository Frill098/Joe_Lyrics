import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { withAdmin } from '@/lib/auth-middleware'
import { z } from 'zod'

const statsQuerySchema = z.object({
  type: z.enum(['global', 'artiste', 'chanson']),
  id: z.string().regex(/^\d+$/).transform(Number).optional(),
}).refine(
  (data) => {
    if ((data.type === 'artiste' || data.type === 'chanson') && !data.id) {
      return false
    }
    return true
  },
  { message: 'L\'ID est requis pour les types "artiste" et "chanson"' }
)

// GET /api/stats - Statistiques globales (ADMIN ONLY)
export const GET = withAdmin(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres de recherche
    const validation = validateSearchParams(searchParams, statsQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { type, id } = validation.data

    if (type === 'global') {
      // Statistiques globales de la plateforme
      const now = new Date()
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

      const [
        totalArtistes,
        totalAlbums,
        totalChansons,
        totalUtilisateurs,
        totalEcoutes,
        totalCommentaires,
        totalSingles,
        totalAlbumTracks,
        utilisateursActifs,
        inscriptionsRecentes,
        chansonsAvecLyrics
      ] = await Promise.all([
        prisma.artiste.count(),
        prisma.album.count(),
        prisma.chanson.count(),
        prisma.utilisateur.count(),
        prisma.ecoute.count(),
        prisma.commentaire.count(),
        prisma.chanson.count({ where: { est_single: true } }),
        prisma.chanson.count({ where: { est_single: false } }),
        // Utilisateurs actifs (ayant écouté au moins une chanson dans les 30 derniers jours)
        prisma.utilisateur.count({
          where: {
            ecoutes: {
              some: {
                date_ecoute: {
                  gte: thirtyDaysAgo
                }
              }
            }
          }
        }),
        // Inscriptions récentes (30 derniers jours)
        prisma.utilisateur.count({
          where: {
            date_inscription: {
              gte: thirtyDaysAgo
            }
          }
        }),
        // Chansons avec lyrics
        prisma.chanson.count({
          where: {
            lyrics_synchronises: {
              not: null
            }
          }
        })
      ])

      // Top 10 chansons les plus écoutées
      const topChansons = await prisma.chanson.findMany({
        include: {
          artiste: {
            select: { nom: true, slug: true }
          },
          _count: {
            select: { ecoutes: true }
          }
        },
        orderBy: {
          ecoutes: {
            _count: 'desc'
          }
        },
        take: 10
      })

      // Top 10 artistes les plus suivis
      const topArtistes = await prisma.artiste.findMany({
        include: {
          _count: {
            select: { abonnements: true }
          }
        },
        orderBy: {
          abonnements: {
            _count: 'desc'
          }
        },
        take: 10
      })

      // Écoutes par jour (7 derniers jours)
      const ecoutesParJour = await prisma.$queryRaw<Array<{ date: Date; count: bigint }>>`
        SELECT DATE(date_ecoute) as date, COUNT(*)::int as count
        FROM ecoute
        WHERE date_ecoute >= ${sevenDaysAgo}
        GROUP BY DATE(date_ecoute)
        ORDER BY date ASC
      `

      // Formater les écoutes par jour pour remplir les jours manquants
      const ecoutesParJourFormatted = []
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
        const dateStr = date.toISOString().split('T')[0]
        const found = ecoutesParJour.find(e => {
          const eDate = new Date(e.date).toISOString().split('T')[0]
          return eDate === dateStr
        })
        ecoutesParJourFormatted.push({
          date: dateStr,
          count: found ? Number(found.count) : 0
        })
      }

      return apiSuccess({
        totaux: {
          artistes: totalArtistes,
          albums: totalAlbums,
          chansons: totalChansons,
          utilisateurs: totalUtilisateurs,
          ecoutes: totalEcoutes,
          commentaires: totalCommentaires
        },
        metriquesAvancees: {
          utilisateursActifs30j: utilisateursActifs,
          inscriptionsRecentes30j: inscriptionsRecentes,
          chansonsAvecLyrics: chansonsAvecLyrics,
          ratioLyrics: totalChansons > 0 ? Math.round((chansonsAvecLyrics / totalChansons) * 100) : 0,
          ecoutesParJour: ecoutesParJourFormatted
        },
        topChansons,
        topArtistes,
        catalogue: {
          singles: totalSingles,
          albumTracks: totalAlbumTracks
        }
      })
    }

    if (type === 'artiste' && id) {
      // Statistiques d'un artiste spécifique
      const artiste = await prisma.artiste.findUnique({
        where: { id_artiste: id },
        include: {
          _count: {
            select: {
              albums: true,
              chansons: true,
              abonnements: true
            }
          }
        }
      })

      if (!artiste) {
        return apiError('Artiste non trouvé', 404)
      }

      // Total d'écoutes pour cet artiste
      const totalEcoutes = await prisma.ecoute.count({
        where: {
          chanson: {
            id_artiste: id
          }
        }
      })

      // Chansons les plus écoutées de l'artiste
      const topChansons = await prisma.chanson.findMany({
        where: { id_artiste: id },
        include: {
          _count: {
            select: { ecoutes: true }
          }
        },
        orderBy: {
          ecoutes: {
            _count: 'desc'
          }
        },
        take: 5
      })

      return apiSuccess({
        artiste,
        totalEcoutes,
        topChansons
      })
    }

    if (type === 'chanson' && id) {
      // Statistiques d'une chanson spécifique
      const chanson = await prisma.chanson.findUnique({
        where: { id_chanson: id },
        include: {
          artiste: true,
          album: true,
          _count: {
            select: {
              ecoutes: true,
              commentaires: true
            }
          }
        }
      })

      if (!chanson) {
        return apiError('Chanson non trouvée', 404)
      }

      // Écoutes par jour (7 derniers jours)
      const septJoursAvant = new Date()
      septJoursAvant.setDate(septJoursAvant.getDate() - 7)

      const ecoutesRecentes = await prisma.ecoute.groupBy({
        by: ['date_ecoute'],
        where: {
          id_chanson: id,
          date_ecoute: {
            gte: septJoursAvant
          }
        },
        _count: true
      })

      return apiSuccess({
        chanson,
        ecoutesRecentes
      })
    }

    return apiError('Type de statistique invalide ou ID manquant', 400)
  } catch (error) {
    console.error('Erreur GET /api/stats:', error)
    return apiError('Erreur lors de la récupération des statistiques', 500)
  }
})
