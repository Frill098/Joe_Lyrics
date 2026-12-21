import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withAdmin } from '@/lib/auth-middleware'
import { artisteSchema, artisteQuerySchema } from '@/lib/validations'
import { validateRequestBody, validateSearchParams } from '@/lib/validation-utils'
import { apiSuccess, apiError } from '@/lib/api-response'
import { logModification } from '@/lib/audit-log'
import { invalidatesCatalogue } from '@/lib/catalogue-cache'
import { DEFAULT_PAGE_SIZE, paginationMeta } from '@/lib/pagination'

// GET /api/artistes - Liste tous les artistes (PUBLIC)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validation des paramètres de recherche
    const validation = validateSearchParams(searchParams, artisteQuerySchema)
    if (validation.success === false) {
      return validation.response
    }

    const { limit, page, search } = validation.data

    const where = search
      ? {
          OR: [
            { nom: { contains: search, mode: 'insensitive' as const } },
            { biographie: { contains: search, mode: 'insensitive' as const } }
          ]
        }
      : {}

    // Pagination toujours active : sans elle, la page chargeait tout le catalogue d'un coup
    const limitEffectif = limit ?? DEFAULT_PAGE_SIZE
    const pageEffective = page ?? 1

    const [artistes, total] = await Promise.all([
      prisma.artiste.findMany({
        where,
        include: {
          _count: {
            select: {
              albums: true,
              chansons: true,
              abonnements: true
            }
          }
        },
        take: limitEffectif,
        skip: (pageEffective - 1) * limitEffectif,
        orderBy: { nom: 'asc' }
      }),
      // Même `where` que la liste : un filtre différent donnerait un total faux
      prisma.artiste.count({ where }),
    ])

    return apiSuccess({
      artistes,
      pagination: paginationMeta(total, pageEffective, limitEffectif),
    })
  } catch (error) {
    console.error('Erreur GET /api/artistes:', error)
    return apiError('Erreur lors de la récupération des artistes', 500)
  }
}

// POST /api/artistes - Créer un nouvel artiste (ADMIN ONLY)
export const POST = invalidatesCatalogue(withAdmin(async (request: NextRequest, _context, session) => {
  try {
    const body = await request.json()
    const { nom, slug, photo, bio, liens_sociaux } = body

    if (!nom || !slug) {
      return apiError('Le nom et le slug sont requis', 400)
    }

    // Rendre le slug unique : si déjà pris, ajouter un suffixe -2, -3, ...
    let slugUnique = slug
    let suffixe = 2
    while (await prisma.artiste.findUnique({ where: { slug: slugUnique } })) {
      slugUnique = `${slug}-${suffixe}`
      suffixe++
    }

    const artiste = await prisma.artiste.create({
      data: {
        nom,
        slug: slugUnique,
        photo: photo || null,
        biographie: bio || null,
        liens_sociaux: liens_sociaux || null,
      }
    })

    // Journaliser la création
    await logModification({
      userId: session.userId,
      action: 'CREATE',
      entite: 'artiste',
      idEntite: artiste.id_artiste,
      nomEntite: artiste.nom,
      details: {
        apres: {
          nom: artiste.nom,
          slug: artiste.slug,
          photo: artiste.photo,
          biographie: artiste.biographie,
          liens_sociaux: artiste.liens_sociaux
        }
      }
    })

    return apiSuccess(artiste, 'Artiste créé avec succès', 201);
  } catch (error: any) {
    console.error('Erreur POST /api/artistes:', error)
    
    if (error.code === 'P2002') {
      return apiError('Un artiste avec ce slug existe déjà', 409);
    }

    return apiError('Erreur lors de la création de l\'artiste', 500);
  }
}))
