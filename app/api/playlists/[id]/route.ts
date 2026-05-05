import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'
import { apiSuccess, apiError } from '@/lib/api-response'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth.config'

// GET /api/playlists/[id] - Récupérer une playlist par ID (AUTH REQUIRED)
export const GET = withAuth(async (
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

    const playlist = await prisma.playlist.findUnique({
      where: { id_playlist: playlistId },
      include: {
        utilisateur: {
          select: {
            id_utilisateur: true,
            nom: true,
            photo_profil: true
          }
        },
        chansons: {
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
          },
          orderBy: { position: 'asc' }
        },
        _count: {
          select: {
            chansons: true
          }
        }
      }
    })

    if (!playlist) {
      return apiError('Playlist non trouvée', 404)
    }

    // Vérifier que l'utilisateur est le propriétaire de la playlist
    if (playlist.id_utilisateur !== parseInt(session.user.id)) {
      return apiError('Accès non autorisé à cette playlist', 403)
    }

    return apiSuccess(playlist)
  } catch (error) {
    console.error('Erreur GET /api/playlists/[id]:', error)
    return apiError('Erreur lors de la récupération de la playlist', 500)
  }
})

// PATCH /api/playlists/[id] - Modifier une playlist (AUTH REQUIRED)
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
    const { nom, description, est_publique } = body

    // Vérifier que la playlist existe et appartient à l'utilisateur
    const existingPlaylist = await prisma.playlist.findUnique({
      where: { id_playlist: playlistId }
    })

    if (!existingPlaylist) {
      return apiError('Playlist non trouvée', 404)
    }

    if (existingPlaylist.id_utilisateur !== parseInt(session.user.id)) {
      return apiError('Accès non autorisé à cette playlist', 403)
    }

    // Préparer les données de mise à jour
    const updateData: any = {}
    if (nom !== undefined) {
      if (!nom || nom.trim().length === 0) {
        return apiError('Le nom de la playlist ne peut pas être vide', 400)
      }
      if (nom.length > 100) {
        return apiError('Le nom ne peut pas dépasser 100 caractères', 400)
      }
      updateData.nom = nom.trim()
    }
    if (description !== undefined) {
      updateData.description = description?.trim() || null
    }
    if (est_publique !== undefined) {
      updateData.est_publique = est_publique === true
    }

    const playlist = await prisma.playlist.update({
      where: { id_playlist: playlistId },
      data: updateData
    })

    return apiSuccess(playlist, 'Playlist modifiée avec succès')
  } catch (error: any) {
    console.error('Erreur PATCH /api/playlists/[id]:', error)
    return apiError('Erreur lors de la modification de la playlist', 500)
  }
})

// DELETE /api/playlists/[id] - Supprimer une playlist (AUTH REQUIRED)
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

    // Vérifier que la playlist existe et appartient à l'utilisateur
    const existingPlaylist = await prisma.playlist.findUnique({
      where: { id_playlist: playlistId }
    })

    if (!existingPlaylist) {
      return apiError('Playlist non trouvée', 404)
    }

    if (existingPlaylist.id_utilisateur !== parseInt(session.user.id)) {
      return apiError('Accès non autorisé à cette playlist', 403)
    }

    await prisma.playlist.delete({
      where: { id_playlist: playlistId }
    })

    return apiSuccess({ message: 'Playlist supprimée avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/playlists/[id]:', error)
    return apiError('Erreur lors de la suppression de la playlist', 500)
  }
})
