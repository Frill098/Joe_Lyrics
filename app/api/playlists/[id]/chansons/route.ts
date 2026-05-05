import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'
import { apiSuccess, apiError } from '@/lib/api-response'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth.config'

// POST /api/playlists/[id]/chansons - Ajouter une chanson à une playlist (AUTH REQUIRED)
export const POST = withAuth(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const { id } = await params
    const playlistId = parseInt(id)

    if (isNaN(playlistId)) {
      return apiError('ID de playlist invalide', 400)
    }

    const body = await request.json()
    const { id_chanson, position } = body

    if (!id_chanson) {
      return apiError('ID de chanson requis', 400)
    }

    // Vérifier que la playlist existe et appartient à l'utilisateur
    const playlist = await prisma.playlist.findUnique({
      where: { id_playlist: playlistId },
      include: {
        _count: {
          select: { chansons: true }
        }
      }
    })

    if (!playlist) {
      return apiError('Playlist non trouvée', 404)
    }

    if (playlist.id_utilisateur !== parseInt(session.user.id)) {
      return apiError('Accès non autorisé à cette playlist', 403)
    }

    // Vérifier que la chanson existe
    const chanson = await prisma.chanson.findUnique({
      where: { id_chanson: parseInt(id_chanson) }
    })

    if (!chanson) {
      return apiError('Chanson non trouvée', 404)
    }

    // Vérifier si la chanson n'est pas déjà dans la playlist
    const existingEntry = await prisma.playlistChanson.findUnique({
      where: {
        id_playlist_id_chanson: {
          id_playlist: playlistId,
          id_chanson: parseInt(id_chanson)
        }
      }
    })

    if (existingEntry) {
      return apiError('Cette chanson est déjà dans la playlist', 409)
    }

    // Déterminer la position (à la fin par défaut)
    const finalPosition = position !== undefined 
      ? parseInt(position) 
      : playlist._count.chansons

    const playlistChanson = await prisma.playlistChanson.create({
      data: {
        id_playlist: playlistId,
        id_chanson: parseInt(id_chanson),
        position: finalPosition
      },
      include: {
        chanson: {
          include: {
            artiste: {
              select: {
                nom: true,
                slug: true
              }
            },
            album: {
              select: {
                titre: true,
                couverture: true
              }
            }
          }
        }
      }
    })

    return apiSuccess(playlistChanson, 'Chanson ajoutée à la playlist', 201)
  } catch (error: any) {
    console.error('Erreur POST /api/playlists/[id]/chansons:', error)
    return apiError('Erreur lors de l\'ajout de la chanson', 500)
  }
})

// DELETE /api/playlists/[id]/chansons - Retirer une chanson d'une playlist (AUTH REQUIRED)
export const DELETE = withAuth(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const { id } = await params
    const playlistId = parseInt(id)

    if (isNaN(playlistId)) {
      return apiError('ID de playlist invalide', 400)
    }

    const body = await request.json()
    const { id_chanson } = body

    if (!id_chanson) {
      return apiError('ID de chanson requis', 400)
    }

    // Vérifier que la playlist existe et appartient à l'utilisateur
    const playlist = await prisma.playlist.findUnique({
      where: { id_playlist: playlistId }
    })

    if (!playlist) {
      return apiError('Playlist non trouvée', 404)
    }

    if (playlist.id_utilisateur !== parseInt(session.user.id)) {
      return apiError('Accès non autorisé à cette playlist', 403)
    }

    // Vérifier que la chanson est dans la playlist
    const playlistChanson = await prisma.playlistChanson.findUnique({
      where: {
        id_playlist_id_chanson: {
          id_playlist: playlistId,
          id_chanson: parseInt(id_chanson)
        }
      }
    })

    if (!playlistChanson) {
      return apiError('Cette chanson n\'est pas dans la playlist', 404)
    }

    await prisma.playlistChanson.delete({
      where: {
        id_playlist_id_chanson: {
          id_playlist: playlistId,
          id_chanson: parseInt(id_chanson)
        }
      }
    })

    return apiSuccess({ message: 'Chanson retirée de la playlist' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/playlists/[id]/chansons:', error)
    return apiError('Erreur lors du retrait de la chanson', 500)
  }
})

// PATCH /api/playlists/[id]/chansons - Réordonner les chansons d'une playlist (AUTH REQUIRED)
export const PATCH = withAuth(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const { id } = await params
    const playlistId = parseInt(id)

    if (isNaN(playlistId)) {
      return apiError('ID de playlist invalide', 400)
    }

    const body = await request.json()
    const { ordre } = body

    if (!ordre || !Array.isArray(ordre)) {
      return apiError('Le paramètre "ordre" doit être un tableau', 400)
    }

    // Vérifier que la playlist existe et appartient à l'utilisateur
    const playlist = await prisma.playlist.findUnique({
      where: { id_playlist: playlistId }
    })

    if (!playlist) {
      return apiError('Playlist non trouvée', 404)
    }

    if (playlist.id_utilisateur !== parseInt(session.user.id)) {
      return apiError('Accès non autorisé à cette playlist', 403)
    }

    // Mettre à jour les positions en transaction
    await prisma.$transaction(
      ordre.map((item: { id_chanson: number; position: number }) =>
        prisma.playlistChanson.update({
          where: {
            id_playlist_id_chanson: {
              id_playlist: playlistId,
              id_chanson: item.id_chanson
            }
          },
          data: {
            position: item.position
          }
        })
      )
    )

    return apiSuccess({ message: 'Ordre des chansons mis à jour' })
  } catch (error: any) {
    console.error('Erreur PATCH /api/playlists/[id]/chansons:', error)
    return apiError('Erreur lors de la réorganisation des chansons', 500)
  }
})
