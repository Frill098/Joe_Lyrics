import { z } from 'zod';

// ============================================================================
// UTILISATEUR SCHEMAS
// ============================================================================

export const utilisateurSchema = z.object({
  nom: z.string().min(1, "Le nom est requis").max(100),
  email: z.string().email("Email invalide"),
  motDePasse: z.string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères")
    .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une majuscule")
    .regex(/[a-z]/, "Le mot de passe doit contenir au moins une minuscule")
    .regex(/[0-9]/, "Le mot de passe doit contenir au moins un chiffre")
    .regex(/[^A-Za-z0-9]/, "Le mot de passe doit contenir au moins un caractère spécial"),
  role: z.enum(['USER', 'ADMIN']).default('USER'),
  photoProfil: z.string().url().optional().nullable(),
  bio: z.string().max(500).optional().nullable(),
});

export const utilisateurUpdateSchema = z.object({
  nom: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
  bio: z.string().max(500).optional().nullable(),
  photo_profil: z.string().url().optional().nullable(),
  role: z.enum(['admin', 'user']).optional(),
  // Changement de mot de passe — les deux champs doivent être fournis ensemble
  motDePasse: z.string().min(8).optional(),
  currentPassword: z.string().optional(),
}).refine(
  (data) => !data.motDePasse || !!data.currentPassword,
  { message: 'Mot de passe actuel requis pour changer le mot de passe', path: ['currentPassword'] }
);

export const utilisateurLoginSchema = z.object({
  email: z.string().email("Email invalide"),
  motDePasse: z.string().min(1, "Le mot de passe est requis"),
});

// ============================================================================
// ARTISTE SCHEMAS
// ============================================================================

export const artisteSchema = z.object({
  nom: z.string().min(1, "Le nom est requis").max(100),
  slug: z.string().min(1, "Le slug est requis").max(100).regex(/^[a-z0-9-]+$/, "Le slug doit contenir uniquement des lettres minuscules, chiffres et tirets"),
  bio: z.string().optional().nullable(),
  photo: z.string().url("URL de photo invalide").optional().nullable(),
  dateNaissance: z.string().datetime().optional().nullable(),
  nationalite: z.string().max(100).optional().nullable(),
});

export const artisteUpdateSchema = artisteSchema.partial();

// ============================================================================
// ALBUM SCHEMAS
// ============================================================================

export const albumSchema = z.object({
  titre: z.string().min(1, "Le titre est requis").max(200),
  slug: z.string().min(1, "Le slug est requis").max(200).regex(/^[a-z0-9-]+$/, "Le slug doit contenir uniquement des lettres minuscules, chiffres et tirets"),
  id_artiste: z.number().int().positive("L'ID de l'artiste doit être un entier positif"),
  annee_sortie: z.number().int().min(1900).max(new Date().getFullYear() + 5),
  couverture: z.string().url("URL de couverture invalide").optional().nullable(),
  description: z.string().optional().nullable(),
});

export const albumUpdateSchema = albumSchema.partial();

export const albumQuerySchema = z.object({
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  artiste_id: z.string().regex(/^\d+$/).transform(Number).optional(),
  search: z.string().optional(),
});

// ============================================================================
// CHANSON SCHEMAS
// ============================================================================

export const chansonSchema = z.object({
  titre: z.string().min(1, "Le titre est requis").max(200),
  slug: z.string().min(1, "Le slug est requis").max(200).regex(/^[a-z0-9-]+$/, "Le slug doit contenir uniquement des lettres minuscules, chiffres et tirets"),
  id_artiste: z.number().int().positive("L'ID de l'artiste doit être un entier positif"),
  id_album: z.number().int().positive("L'ID de l'album doit être un entier positif").optional().nullable(),
  youtube_url: z.string().url("URL YouTube invalide").optional().nullable(),
  lyrics_synchronises: z.string().optional().nullable(),
  est_single: z.boolean().default(false),
});

export const chansonUpdateSchema = chansonSchema.partial();

export const chansonQuerySchema = z.object({
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  artiste_id: z.string().regex(/^\d+$/).transform(Number).optional(),
  album_id: z.string().regex(/^\d+$/).transform(Number).optional(),
  search: z.string().optional(),
  singles: z.enum(['true', 'false']).optional(),
});

// ============================================================================
// ARTICLE SCHEMAS
// ============================================================================

export const articleSchema = z.object({
  titre: z.string().min(1, "Le titre est requis").max(200),
  slug: z.string().min(1, "Le slug est requis").max(200).regex(/^[a-z0-9-]+$/, "Le slug doit contenir uniquement des lettres minuscules, chiffres et tirets"),
  contenu: z.string().min(1, "Le contenu est requis"),
  id_utilisateur: z.number().int().positive("L'ID de l'utilisateur doit être un entier positif"),
  image_url: z.string().url("L'URL de l'image doit être valide").nullable().optional(),
});

export const articleUpdateSchema = articleSchema.partial();

export const articleQuerySchema = z.object({
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  search: z.string().optional(),
});

// ============================================================================
// EVENEMENT SCHEMAS
// ============================================================================

export const evenementSchema = z.object({
  titre: z.string().min(1, "Le titre est requis").max(200),
  description: z.string().optional().nullable(),
  date_evenement: z.string().datetime(),
  lieu: z.string().min(1, "Le lieu est requis").max(200),
  affiche: z.string().url("URL de l'affiche invalide").optional().nullable(),
  artiste_ids: z.array(z.number().int().positive()).optional(),
});

export const evenementUpdateSchema = evenementSchema.partial();

export const evenementQuerySchema = z.object({
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  artiste_id: z.string().regex(/^\d+$/).transform(Number).optional(),
  a_venir: z.enum(['true', 'false']).optional(),
});

// ============================================================================
// COMMENTAIRE SCHEMAS
// ============================================================================

export const commentaireSchema = z.object({
  contenu: z.string().min(1, "Le contenu est requis").max(1000),
  id_utilisateur: z.number().int().positive("L'ID de l'utilisateur doit être un entier positif"),
  id_chanson: z.number().int().positive("L'ID de la chanson doit être un entier positif"),
});

export const commentaireUpdateSchema = z.object({
  contenu: z.string().min(1, "Le contenu est requis").max(1000),
});

export const commentaireQuerySchema = z.object({
  chanson_id: z.string().regex(/^\d+$/).transform(Number).optional(),
  utilisateur_id: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
});

// ============================================================================
// FAVORI SCHEMAS
// ============================================================================

export const favoriSchema = z.object({
  id_utilisateur: z.number().int().positive("L'ID de l'utilisateur doit être un entier positif"),
  id_cible: z.number().int().positive("L'ID de la cible doit être un entier positif"),
  type_cible: z.enum(['chanson', 'artiste']),
});

export const favoriQuerySchema = z.object({
  utilisateur_id: z.string().regex(/^\d+$/).transform(Number),
  type_cible: z.enum(['chanson', 'artiste']).optional(),
});

export const favoriDeleteSchema = z.object({
  utilisateur_id: z.string().regex(/^\d+$/).transform(Number),
  id_cible: z.string().regex(/^\d+$/).transform(Number),
  type_cible: z.enum(['chanson', 'artiste']),
});

// ============================================================================
// ABONNEMENT SCHEMAS
// ============================================================================

export const abonnementSchema = z.object({
  id_utilisateur: z.number().int().positive("L'ID de l'utilisateur doit être un entier positif"),
  id_artiste: z.number().int().positive("L'ID de l'artiste doit être un entier positif"),
});

export const abonnementQuerySchema = z.object({
  utilisateur_id: z.string().regex(/^\d+$/).transform(Number).optional(),
  artiste_id: z.string().regex(/^\d+$/).transform(Number).optional(),
});

export const abonnementDeleteSchema = z.object({
  utilisateur_id: z.string().regex(/^\d+$/).transform(Number),
  artiste_id: z.string().regex(/^\d+$/).transform(Number),
});

// ============================================================================
// ECOUTE SCHEMAS
// ============================================================================

export const ecouteSchema = z.object({
  id_utilisateur: z.number().int().positive("L'ID de l'utilisateur doit être un entier positif"),
  id_chanson: z.number().int().positive("L'ID de la chanson doit être un entier positif"),
});

// ============================================================================
// ARTISTE QUERY SCHEMAS
// ============================================================================

export const artisteQuerySchema = z.object({
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  search: z.string().optional(),
});

// ============================================================================
// ROUTE PARAMS SCHEMAS
// ============================================================================

export const slugParamSchema = z.object({
  slug: z.string().min(1, "Le slug est requis"),
});

export const idParamSchema = z.object({
  id: z.string().regex(/^\d+$/, "L'ID doit être un nombre").transform(Number),
});

// ============================================================================
// LYRICS UPLOAD SCHEMAS
// ============================================================================

export const lyricsUploadSchema = z.object({
  chansonId: z.number().int().positive("L'ID de la chanson doit être un entier positif"),
  file: z.instanceof(File).refine(
    (file) => file.type === 'text/plain' || file.name.endsWith('.txt'),
    "Le fichier doit être au format .txt"
  ).refine(
    (file) => file.size <= 1024 * 1024, // 1MB
    "Le fichier ne doit pas dépasser 1MB"
  ),
});

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function validateRequest<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; errors: z.ZodError } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}

export function formatZodErrors(error: z.ZodError): Record<string, string[]> {
  const formatted: Record<string, string[]> = {};
  error.issues.forEach((err) => {
    const path = err.path.join('.');
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(err.message);
  });
  return formatted;
}
