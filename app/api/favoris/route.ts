import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth-middleware'
import { favoriSchema } from '@/lib/validations'
import { validateRequestBody } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/favoris - Liste tous les favoris de l'utilisateur connecté (AUTH REQUIRED)
export const GET = withAuth(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const { searchParams } = new URL(request.url)
    // Accepter 'type' ou 'type_cible' pour la rétrocompatibilité
    const type_cible = (searchParams.get('type_cible') || searchParams.get('type')) as 'chanson' | 'artiste' | 'album' | null
    const id_cible = searchParams.get('id_cible')

    const where: any = {
      id_utilisateur: parseInt(session.user.id)
    }

    if (type_cible) where.type_cible = type_cible
    if (id_cible) where.id_cible = parseInt(id_cible)

    const favoris = await prisma.favori.findMany({
      where,
      orderBy: { date_ajout: 'desc' }
    })

    // Enrichir avec les données des cibles
    const favorisEnrichis = await Promise.all(
      favoris.map(async (favori) => {
        if (favori.type_cible === 'chanson') {
          const chanson = await prisma.chanson.findUnique({
            where: { id_chanson: favori.id_cible },
            include: {
              artiste: {
                select: { nom: true, slug: true }
              }
            }
          })
          return {
            ...favori,
            id_element: favori.id_cible,
            chanson,
            artiste: null
          }
        } else if (favori.type_cible === 'artiste') {
          const artiste = await prisma.artiste.findUnique({
            where: { id_artiste: favori.id_cible }
          })
          return {
            ...favori,
            id_element: favori.id_cible,
            chanson: null,
            artiste
          }
        }
        return favori
      })
    )

    return apiSuccess(favorisEnrichis)
  } catch (error) {
    console.error('Erreur GET /api/favoris:', error)
    return apiError('Erreur lors de la récupération des favoris', 500)
  }
})

// POST /api/favoris - Ajouter un favori (AUTH REQUIRED)
export const POST = withAuth(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const body = await request.json()
    const { type_favori, id_element } = body

    if (!type_favori || !id_element) {
      return apiError('type_favori et id_element sont requis', 400)
    }

    const id_utilisateur = parseInt(session.user.id)
    const id_cible = parseInt(id_element)
    const type_cible = type_favori as 'chanson' | 'artiste' | 'album'

    // Vérifier si le favori existe déjà
    const existant = await prisma.favori.findFirst({
      where: {
        id_utilisateur,
        id_cible,
        type_cible
      }
    })

    if (existant) {
      return apiError('Ce favori existe déjà', 409)
    }

    const favori = await prisma.favori.create({
      data: {
        id_utilisateur,
        id_cible,
        type_cible
      }
    })

    return apiSuccess(favori, 'Favori ajouté avec succès', 201)
  } catch (error: any) {
    console.error('Erreur POST /api/favoris:', error)
    
    if (error.code === 'P2003') {
      return apiError('L\'utilisateur spécifié n\'existe pas', 404)
    }

    return apiError('Erreur lors de l\'ajout du favori', 500)
  }
})

// DELETE /api/favoris - Supprimer un favori (AUTH REQUIRED)
export const DELETE = withAuth(async (request: NextRequest) => {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return apiError('Non authentifié', 401)
    }

    const body = await request.json()
    const { type_favori, id_element } = body

    if (!type_favori || !id_element) {
      return apiError('type_favori et id_element sont requis', 400)
    }

    const id_utilisateur = parseInt(session.user.id)
    const id_cible = parseInt(id_element)
    const type_cible = type_favori as 'chanson' | 'artiste' | 'album'

    const favori = await prisma.favori.findFirst({
      where: {
        id_utilisateur,
        id_cible,
        type_cible
      }
    })

    if (!favori) {
      return apiError('Favori non trouvé', 404)
    }

    await prisma.favori.delete({
      where: { id_favori: favori.id_favori }
    })

    return apiSuccess({ message: 'Favori supprimé avec succès' })
  } catch (error) {
    console.error('Erreur DELETE /api/favoris:', error)
    return apiError('Erreur lors de la suppression du favori', 500)
  }
})
