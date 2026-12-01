// Hachage des mots de passe. La règle de complexité unique est passwordSchema (lib/validations.ts).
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
