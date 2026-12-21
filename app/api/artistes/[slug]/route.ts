import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { artisteUpdateSchema, slugParamSchema } from '@/lib/validations'
import { validateRequestBody, validateRouteParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { logModification, logModificationDansTransaction, getChangedFields } from '@/lib/audit-log'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { invalidatesCatalogue } from '@/lib/catalogue-cache'

// GET /api/artistes/[slug] - Récupérer un artiste par slug (PUBLIC)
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

    const artiste = await prisma.artiste.findUnique({
      where: { slug: validation.data.slug },
      include: {
        albums: {
          include: {
            _count: {
              select: {
                chansons: true
              }
            }
          },
          orderBy: { annee_sortie: 'desc' }
        },
        chansons: {
          include: {
            album: true
          },
          orderBy: { titre: 'asc' }
        },
        _count: {
          select: {
            abonnements: true,
            evenements: true
          }
        }
      }
    })

    if (!artiste) {
      return apiError('Artiste non trouvé', 404)
    }

    return apiSuccess(artiste)
  } catch (error) {
    console.error('Erreur GET /api/artistes/[slug]:', error)
    return apiError('Erreur lors de la récupération de l\'artiste', 500)
  }
}

// PUT /api/artistes/[slug] - Mettre à jour un artiste (ADMIN ONLY)
export const PUT = invalidatesCatalogue(withAdmin(async (
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) => {
  try {
    const session = await getServerSession(authOptions)
    const { slug } = await params
    
    if (!slug) {
      return apiError('Slug requis', 400)
    }

    // Récupérer l'artiste avant modification
    const artisteAvant = await prisma.artiste.findUnique({
      where: { slug }
    })

    if (!artisteAvant) {
      return apiError('Artiste non trouvé', 404)
    }

    const body = await request.json()
    const { nom, photo, bio, liens_sociaux, slug: newSlug } = body

    const updateData: any = {}
    if (nom !== undefined) updateData.nom = nom
    if (photo !== undefined) updateData.photo = photo
    if (bio !== undefined) updateData.biographie = bio
    if (liens_sociaux !== undefined) updateData.liens_sociaux = liens_sociaux
    if (newSlug !== undefined) updateData.slug = newSlug

    const artiste = await prisma.artiste.update({
      where: { slug },
      data: updateData
    })

    // Journaliser la modification
    const champsModifies = getChangedFields(
      {
        nom: artisteAvant.nom,
        photo: artisteAvant.photo,
        biographie: artisteAvant.biographie,
        liens_sociaux: artisteAvant.liens_sociaux,
        slug: artisteAvant.slug
      },
      {
        nom: artiste.nom,
        photo: artiste.photo,
        biographie: artiste.biographie,
        liens_sociaux: artiste.liens_sociaux,
        slug: artiste.slug
      }
    )

    if (champsModifies.champs.length > 0 && session?.user?.id) {
      await logModification({
        userId: parseInt(session.user.id),
        action: 'UPDATE',
        entite: 'artiste',
        idEntite: artiste.id_artiste,
        nomEntite: artiste.nom,
        details: {
          avant: champsModifies.avant,
          apres: champsModifies.apres,
          champs: champsModifies.champs
        }
      })
    }

    return apiSuccess(artiste, 'Artiste mis à jour avec succès')
  } catch (error: any) {
    console.error('Erreur PUT /api/artistes/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Artiste non trouvé', 404)
    }

    if (error.code === 'P2002') {
      return apiError('Un artiste avec ce slug existe déjà', 409)
    }

    return apiError('Erreur lors de la mise à jour de l\'artiste', 500)
  }
}))

// DELETE /api/artistes/[slug] - Supprimer un artiste (ADMIN ONLY)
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

    // Récupérer l'artiste avant suppression
    const artiste = await prisma.artiste.findUnique({
      where: { slug: validation.data.slug }
    })

    if (!artiste) {
      return apiError('Artiste non trouvé', 404)
    }

    // DB-06 : Favori.id_cible est polymorphe (pas de clé étrangère), donc la base ne peut pas
    // cascader. Sans ce nettoyage, les favoris pointeraient vers un artiste supprimé.
    await prisma.$transaction(async tx => {
      await tx.artiste.delete({
        where: { slug: validation.data.slug }
      })

      await tx.favori.deleteMany({
        where: { type_cible: 'artiste', id_cible: artiste.id_artiste },
      })

      if (session?.user?.id) await logModificationDansTransaction(tx, {
      userId: parseInt(session.user.id),
      action: 'DELETE',
      entite: 'artiste',
      idEntite: artiste.id_artiste,
      nomEntite: artiste.nom,
      details: {
        avant: {
          nom: artiste.nom,
          slug: artiste.slug,
          photo: artiste.photo,
          biographie: artiste.biographie,
          liens_sociaux: artiste.liens_sociaux
        }
      }
      })
    })

    return apiSuccess({ message: 'Artiste supprimé avec succès' })
  } catch (error: any) {
    console.error('Erreur DELETE /api/artistes/[slug]:', error)
    
    if (error.code === 'P2025') {
      return apiError('Artiste non trouvé', 404)
    }

    return apiError('Erreur lors de la suppression de l\'artiste', 500)
  }
}))
