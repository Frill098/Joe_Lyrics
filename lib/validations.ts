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

export const utilisateurUpdateSchema = utilisateurSchema.partial().omit({ motDePasse: true });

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
  artisteId: z.number().int().positive("L'ID de l'artiste doit être un entier positif"),
  dateSortie: z.string().datetime(),
  couverture: z.string().url("URL de couverture invalide").optional().nullable(),
  description: z.string().optional().nullable(),
});

export const albumUpdateSchema = albumSchema.partial();

// ============================================================================
// CHANSON SCHEMAS
// ============================================================================

export const chansonSchema = z.object({
  titre: z.string().min(1, "Le titre est requis").max(200),
  slug: z.string().min(1, "Le slug est requis").max(200).regex(/^[a-z0-9-]+$/, "Le slug doit contenir uniquement des lettres minuscules, chiffres et tirets"),
  artisteId: z.number().int().positive("L'ID de l'artiste doit être un entier positif"),
  albumId: z.number().int().positive("L'ID de l'album doit être un entier positif").optional().nullable(),
  duree: z.number().int().positive("La durée doit être un entier positif"),
  fichierAudio: z.string().url("URL du fichier audio invalide"),
  paroles: z.string().optional().nullable(),
  fichierParoles: z.string().url("URL du fichier paroles invalide").optional().nullable(),
  dateAjout: z.string().datetime().optional(),
});

export const chansonUpdateSchema = chansonSchema.partial();

// ============================================================================
// ARTICLE SCHEMAS
// ============================================================================

export const articleSchema = z.object({
  titre: z.string().min(1, "Le titre est requis").max(200),
  slug: z.string().min(1, "Le slug est requis").max(200).regex(/^[a-z0-9-]+$/, "Le slug doit contenir uniquement des lettres minuscules, chiffres et tirets"),
  contenu: z.string().min(1, "Le contenu est requis"),
  auteurId: z.number().int().positive("L'ID de l'auteur doit être un entier positif"),
  image: z.string().url("URL de l'image invalide").optional().nullable(),
  publie: z.boolean().default(false),
});

export const articleUpdateSchema = articleSchema.partial();

// ============================================================================
// EVENEMENT SCHEMAS
// ============================================================================

export const evenementSchema = z.object({
  titre: z.string().min(1, "Le titre est requis").max(200),
  description: z.string().optional().nullable(),
  date: z.string().datetime(),
  lieu: z.string().max(200).optional().nullable(),
  artisteId: z.number().int().positive("L'ID de l'artiste doit être un entier positif").optional().nullable(),
  image: z.string().url("URL de l'image invalide").optional().nullable(),
});

export const evenementUpdateSchema = evenementSchema.partial();

// ============================================================================
// COMMENTAIRE SCHEMAS
// ============================================================================

export const commentaireSchema = z.object({
  contenu: z.string().min(1, "Le contenu est requis").max(1000),
  utilisateurId: z.number().int().positive("L'ID de l'utilisateur doit être un entier positif"),
  chansonId: z.number().int().positive("L'ID de la chanson doit être un entier positif").optional().nullable(),
  articleId: z.number().int().positive("L'ID de l'article doit être un entier positif").optional().nullable(),
}).refine(
  (data) => (data.chansonId !== null && data.chansonId !== undefined) || (data.articleId !== null && data.articleId !== undefined),
  { message: "Un commentaire doit être lié à une chanson ou un article" }
);

export const commentaireUpdateSchema = z.object({
  contenu: z.string().min(1, "Le contenu est requis").max(1000),
});

// ============================================================================
// FAVORI SCHEMAS
// ============================================================================

export const favoriSchema = z.object({
  utilisateurId: z.number().int().positive("L'ID de l'utilisateur doit être un entier positif"),
  chansonId: z.number().int().positive("L'ID de la chanson doit être un entier positif"),
});

// ============================================================================
// ABONNEMENT SCHEMAS
// ============================================================================

export const abonnementSchema = z.object({
  utilisateurId: z.number().int().positive("L'ID de l'utilisateur doit être un entier positif"),
  artisteId: z.number().int().positive("L'ID de l'artiste doit être un entier positif"),
});

// ============================================================================
// ECOUTE SCHEMAS
// ============================================================================

export const ecouteSchema = z.object({
  utilisateurId: z.number().int().positive("L'ID de l'utilisateur doit être un entier positif"),
  chansonId: z.number().int().positive("L'ID de la chanson doit être un entier positif"),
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
  error.errors.forEach((err) => {
    const path = err.path.join('.');
    if (!formatted[path]) {
      formatted[path] = [];
    }
    formatted[path].push(err.message);
  });
  return formatted;
}
