import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { chansonUpdateSchema, slugParamSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { logModification, logModificationDansTransaction, getChangedFields } from '@/lib/audit-log'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { invalidatesCatalogue } from '@/lib/catalogue-cache'

// GET /api/chansons/[slug] - Récupérer une chanson par slug (PUBLIC)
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

    const chanson = await prisma.chanson.findUnique({
      where: { slug: validation.data.slug },
      include: {
        artiste: true,
        album: true,
        commentaires: {
          include: {
            utilisateur: {
              select: {
                id_utilisateur: true,
                nom: true
              }
            }
          },
          orderBy: { date_commentaire: 'desc' }
        },
        _count: {
          select: { ecoutes: true }
        }
      }
    })

    if (!chanson) {
      return apiError('Chanson non trouvée', 404)
    }

    return apiSuccess(chanson)
  } catch (error) {
    console.error('Erreur GET /api/chansons/[slug]:', error)
    return apiError('Erreur lors de la récupération de la chanson', 500)
  }
}

// PUT /api/chansons/[slug] - Mettre à jour une chanson (ADMIN ONLY)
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
    const chansonAvant = await prisma.chanson.findUnique({
      where: { slug: paramsValidation.data.slug },
      include: { artiste: true, album: true }
    })

    if (!chansonAvant) {
      return apiError('Chanson non trouvée', 404)
    }

    // Validation du corps de la requête
    const bodyValidation = await validateRequestBody(request, chansonUpdateSchema)
    if (bodyValidation.success === false) {
      return bodyValidation.response
    }

    const chanson = await prisma.chanson.update({
      where: { slug: paramsValidation.data.slug },
      data: bodyValidation.data,
      include: {
        artiste: true,
        album: true
      }
    })

    // Journaliser la modification
    if (session?.user?.id) {
      const champsModifies = getChangedFields(chansonAvant, chanson)
      await logModification({
        userId: parseInt(session.user.id),
        action: 'UPDATE',
        entite: 'chanson',
        idEntite: chanson.id_chanson,
        nomEntite: chanson.titre,
        details: {
          avant: champsModifies.avant,
          apres: champsModifies.apres,
          champs: champsModifies.champs
        }
      })
    }

    return apiSuccess(chanson, 'Chanson mise à jour avec succès')
  } catch (error: any) {
    console.error('Erreur PUT /api/chansons/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Chanson non trouvée', 404)
    }

    if (error.code === 'P2002') {
      return apiError('Une chanson avec ce slug existe déjà', 409)
    }

    return apiError('Erreur lors de la mise à jour de la chanson', 500)
  }
}))

// DELETE /api/chansons/[slug] - Supprimer une chanson (ADMIN ONLY)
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

    // Récupérer la chanson avant suppression
    const chanson = await prisma.chanson.findUnique({
      where: { slug: validation.data.slug },
      include: { artiste: true, album: true }
    })

    if (!chanson) {
      return apiError('Chanson non trouvée', 404)
    }

    // DB-06 : Favori.id_cible est polymorphe (pas de clé étrangère), donc la base ne peut pas
    // cascader. Sans ce nettoyage, les favoris pointeraient vers une chanson supprimée.
    // Le tout dans une transaction : une panne au milieu laisserait des favoris orphelins.
    await prisma.$transaction(async tx => {
      await tx.chanson.delete({
        where: { slug: validation.data.slug }
      })

      await tx.favori.deleteMany({
        where: { type_cible: 'chanson', id_cible: chanson.id_chanson },
      })

      if (session?.user?.id) {
        await logModificationDansTransaction(tx, {
          userId: parseInt(session.user.id),
          action: 'DELETE',
          entite: 'chanson',
          idEntite: chanson.id_chanson,
          nomEntite: chanson.titre,
          details: {
            artiste: chanson.artiste.nom,
            album: chanson.album?.titre,
            slug: chanson.slug
          }
        })
      }
    })

    return apiSuccess({ message: 'Chanson supprimée avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/chansons/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Chanson non trouvée', 404)
    }

    return apiError('Erreur lors de la suppression de la chanson', 500)
  }
}))
