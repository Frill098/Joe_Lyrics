import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'
import { apiSuccess, apiError } from '@/lib/api-response'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth.config'

// GET /api/playlists - Liste les playlists de l'utilisateur connecté (AUTH REQUIRED)
export const GET = withAuth(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const id_utilisateur = parseInt(session.user.id)

    const playlists = await prisma.playlist.findMany({
      where: { id_utilisateur },
      include: {
        _count: {
          select: {
            chansons: true
          }
        },
        chansons: {
          take: 4,
          include: {
            chanson: {
              include: {
                album: {
                  select: {
                    couverture: true
                  }
                }
              }
            }
          },
          orderBy: { position: 'asc' }
        }
      },
      orderBy: { date_creation: 'desc' }
    })

    return apiSuccess(playlists)
  } catch (error) {
    console.error('Erreur GET /api/playlists:', error)
    return apiError('Erreur lors de la récupération des playlists', 500)
  }
})

// POST /api/playlists - Créer une nouvelle playlist (AUTH REQUIRED)
export const POST = withAuth(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const body = await request.json()
    const { nom, description, est_publique } = body

    if (!nom || nom.trim().length === 0) {
      return apiError('Le nom de la playlist est requis', 400)
    }

    if (nom.length > 100) {
      return apiError('Le nom ne peut pas dépasser 100 caractères', 400)
    }

    const id_utilisateur = parseInt(session.user.id)

    const playlist = await prisma.playlist.create({
      data: {
        id_utilisateur,
        nom: nom.trim(),
        description: description?.trim() || null,
        est_publique: est_publique === true ? true : false
      }
    })

    return apiSuccess(playlist, 'Playlist créée avec succès', 201)
  } catch (error: any) {
    console.error('Erreur POST /api/playlists:', error)
    return apiError('Erreur lors de la création de la playlist', 500)
  }
})
