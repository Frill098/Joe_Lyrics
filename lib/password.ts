// Utilitaires pour les mots de passe
import { hash, compare } from 'bcryptjs'

const SALT_ROUNDS = 12

/**
 * Hasher un mot de passe
 */
export async function hashPassword(password: string): Promise<string> {
  return await hash(password, SALT_ROUNDS)
}

/**
 * Vérifier un mot de passe
 */
export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return await compare(password, hashedPassword)
}

/**
 * Valider la force d'un mot de passe
 */
export function validatePasswordStrength(password: string): {
  valid: boolean
  errors: string[]
} {
  const errors: string[] = []
  
  if (password.length < 8) {
    errors.push('Le mot de passe doit contenir au moins 8 caractères')
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins une majuscule')
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins une minuscule')
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins un chiffre')
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}
