import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/stats - Statistiques globales
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'global', 'artiste', 'chanson'
    const id = searchParams.get('id')

    if (type === 'global') {
      // Statistiques globales de la plateforme
      const [
        totalArtistes,
        totalAlbums,
        totalChansons,
        totalUtilisateurs,
        totalEcoutes,
        totalCommentaires
      ] = await Promise.all([
        prisma.artiste.count(),
        prisma.album.count(),
        prisma.chanson.count(),
        prisma.utilisateur.count(),
        prisma.ecoute.count(),
        prisma.commentaire.count()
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

      return NextResponse.json({
        totaux: {
          artistes: totalArtistes,
          albums: totalAlbums,
          chansons: totalChansons,
          utilisateurs: totalUtilisateurs,
          ecoutes: totalEcoutes,
          commentaires: totalCommentaires
        },
        topChansons,
        topArtistes
      })
    }

    if (type === 'artiste' && id) {
      // Statistiques d'un artiste spécifique
      const artiste = await prisma.artiste.findUnique({
        where: { id_artiste: parseInt(id) },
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
        return NextResponse.json(
          { error: 'Artiste non trouvé' },
          { status: 404 }
        )
      }

      // Total d'écoutes pour cet artiste
      const totalEcoutes = await prisma.ecoute.count({
        where: {
          chanson: {
            id_artiste: parseInt(id)
          }
        }
      })

      // Chansons les plus écoutées de l'artiste
      const topChansons = await prisma.chanson.findMany({
        where: { id_artiste: parseInt(id) },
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

      return NextResponse.json({
        artiste,
        totalEcoutes,
        topChansons
      })
    }

    if (type === 'chanson' && id) {
      // Statistiques d'une chanson spécifique
      const chanson = await prisma.chanson.findUnique({
        where: { id_chanson: parseInt(id) },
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
        return NextResponse.json(
          { error: 'Chanson non trouvée' },
          { status: 404 }
        )
      }

      // Écoutes par jour (7 derniers jours)
      const septJoursAvant = new Date()
      septJoursAvant.setDate(septJoursAvant.getDate() - 7)

      const ecoutesRecentes = await prisma.ecoute.groupBy({
        by: ['date_ecoute'],
        where: {
          id_chanson: parseInt(id),
          date_ecoute: {
            gte: septJoursAvant
          }
        },
        _count: true
      })

      return NextResponse.json({
        chanson,
        ecoutesRecentes
      })
    }

    return NextResponse.json(
      { error: 'Type de statistique invalide ou ID manquant' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Erreur GET /api/stats:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des statistiques' },
      { status: 500 }
    )
  }
}
