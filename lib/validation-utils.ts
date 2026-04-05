import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { apiError } from './api-response';
import { formatZodErrors } from './validations';

/**
 * Valide le corps de la requête avec un schéma Zod
 * Retourne les données validées ou une réponse d'erreur
 */
export async function validateRequestBody<T>(
  request: NextRequest,
  schema: z.ZodSchema<T>
): Promise<{ success: true; data: T } | { success: false; response: NextResponse }> {
  try {
    const body = await request.json();
    const result = schema.safeParse(body);

    if (!result.success) {
      const errors = formatZodErrors(result.error);
      return {
        success: false,
        response: apiError('Données invalides', 400, errors),
      };
    }

    return { success: true, data: result.data };
  } catch (error) {
    return {
      success: false,
      response: apiError('Corps de la requête invalide', 400),
    };
  }
}

/**
 * Valide les paramètres de recherche avec un schéma Zod
 * Retourne les données validées ou une réponse d'erreur
 */
export function validateSearchParams<T>(
  searchParams: URLSearchParams,
  schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; response: NextResponse } {
  const params = Object.fromEntries(searchParams.entries());
  const result = schema.safeParse(params);

  if (!result.success) {
    const errors = formatZodErrors(result.error);
    return {
      success: false,
      response: apiError('Paramètres invalides', 400, errors),
    };
  }

  return { success: true, data: result.data };
}

/**
 * Valide les paramètres de route avec un schéma Zod
 * Retourne les données validées ou une réponse d'erreur
 */
export function validateRouteParams<T>(
  params: Record<string, string | string[]>,
  schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; response: NextResponse } {
  const result = schema.safeParse(params);

  if (!result.success) {
    const errors = formatZodErrors(result.error);
    return {
      success: false,
      response: apiError('Paramètres de route invalides', 400, errors),
    };
  }

  return { success: true, data: result.data };
}
