import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { albumUpdateSchema, slugParamSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { logModification, logModificationDansTransaction, getChangedFields } from '@/lib/audit-log'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { invalidatesCatalogue } from '@/lib/catalogue-cache'
import { coverColorUpdate } from '@/lib/cover-color'

// GET /api/albums/[slug] - Récupérer un album par slug (PUBLIC)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    
    // Validation des paramètres de route
    const validation = validateRouteParams({ slug }, slugParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    const album = await prisma.album.findUnique({
      where: { slug: validation.data.slug },
      include: {
        artiste: true,
        chansons: {
          orderBy: { titre: 'asc' }
        },
        _count: {
          select: { chansons: true }
        }
      }
    })

    if (!album) {
      return apiError('Album non trouvé', 404)
    }

    return apiSuccess(album)
  } catch (error) {
    console.error('Erreur GET /api/albums/[slug]:', error)
    return apiError('Erreur lors de la récupération de l\'album', 500)
  }
}

// PUT /api/albums/[slug] - Mettre à jour un album (ADMIN ONLY)
export const PUT = invalidatesCatalogue(withAdmin(async (
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) => {
  try {
    const session = await getServerSession(authOptions)
    const { slug } = await params
    
    // Validation des paramètres de route
    const paramsValidation = validateRouteParams({ slug }, slugParamSchema)
    if (paramsValidation.success === false) {
      return paramsValidation.response
    }

    // Récupérer l'état avant modification
    const albumAvant = await prisma.album.findUnique({
      where: { slug: paramsValidation.data.slug },
      include: { artiste: true }
    })

    if (!albumAvant) {
      return apiError('Album non trouvé', 404)
    }

    // Validation du corps de la requête
    const bodyValidation = await validateRequestBody(request, albumUpdateSchema)
    if (bodyValidation.success === false) {
      return bodyValidation.response
    }

    const album = await prisma.album.update({
      where: { slug: paramsValidation.data.slug },
      data: {
        ...bodyValidation.data,
        // Couverture changée → couleur dominante recalculée ; retirée → effacée
        ...(await coverColorUpdate(bodyValidation.data.couverture, albumAvant.couverture))
      },
      include: {
        artiste: true
      }
    })

    // Journaliser la modification
    if (session?.user?.id) {
      const champsModifies = getChangedFields(albumAvant, album)
      await logModification({
        userId: parseInt(session.user.id),
        action: 'UPDATE',
        entite: 'album',
        idEntite: album.id_album,
        nomEntite: album.titre,
        details: {
          avant: champsModifies.avant,
          apres: champsModifies.apres,
          champs: champsModifies.champs
        }
      })
    }

    return apiSuccess(album, 'Album mis à jour avec succès')
  } catch (error: any) {
    console.error('Erreur PUT /api/albums/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Album non trouvé', 404)
    }

    if (error.code === 'P2002') {
      return apiError('Un album avec ce slug existe déjà', 409)
    }

    return apiError('Erreur lors de la mise à jour de l\'album', 500)
  }
}))

// DELETE /api/albums/[slug] - Supprimer un album (ADMIN ONLY)
export const DELETE = invalidatesCatalogue(withAdmin(async (
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) => {
  try {
    const session = await getServerSession(authOptions)
    const { slug } = await params
    
    // Validation des paramètres de route
    const validation = validateRouteParams({ slug }, slugParamSchema)
    if (validation.success === false) {
      return validation.response
    }

    // Récupérer l'album avant suppression
    const album = await prisma.album.findUnique({
      where: { slug: validation.data.slug },
      include: { artiste: true }
    })

    if (!album) {
      return apiError('Album non trouvé', 404)
    }

    // DB-06 : Favori.id_cible est polymorphe (pas de clé étrangère), donc la base ne peut pas
    // cascader. Sans ce nettoyage, les favoris pointeraient vers un album supprimé.
    await prisma.$transaction(async tx => {
      await tx.album.delete({
        where: { slug: validation.data.slug }
      })

      await tx.favori.deleteMany({
        where: { type_cible: 'album', id_cible: album.id_album },
      })

      if (session?.user?.id) {
        await logModificationDansTransaction(tx, {
          userId: parseInt(session.user.id),
          action: 'DELETE',
          entite: 'album',
          idEntite: album.id_album,
          nomEntite: album.titre,
          details: {
            artiste: album.artiste.nom,
            annee_sortie: album.annee_sortie,
            slug: album.slug
          }
        })
      }
    })

    return apiSuccess({ message: 'Album supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/albums/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Album non trouvé', 404)
    }

    return apiError('Erreur lors de la suppression de l\'album', 500)
  }
}))
