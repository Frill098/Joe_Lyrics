/**
 * Règle unique de mot de passe (SEC-18), partagée par le serveur (passwordSchema)
 * et les formulaires (liste de contrôle à l'inscription, paramètres, réinitialisation).
 */

export const PASSWORD_MAX_LENGTH = 128

export interface PasswordRule {
  /** Libellé court pour la liste de contrôle du formulaire */
  label: string
  /** Message d'erreur complet */
  message: string
  test: (password: string) => boolean
}

export const PASSWORD_RULES: readonly PasswordRule[] = [
  { label: '8 caractères minimum', message: 'Le mot de passe doit contenir au moins 8 caractères', test: p => p.length >= 8 },
  { label: 'Une majuscule', message: 'Le mot de passe doit contenir au moins une majuscule', test: p => /[A-Z]/.test(p) },
  { label: 'Une minuscule', message: 'Le mot de passe doit contenir au moins une minuscule', test: p => /[a-z]/.test(p) },
  { label: 'Un chiffre', message: 'Le mot de passe doit contenir au moins un chiffre', test: p => /[0-9]/.test(p) },
  { label: 'Un caractère spécial', message: 'Le mot de passe doit contenir au moins un caractère spécial', test: p => /[^A-Za-z0-9]/.test(p) },
]

/** Messages des règles non respectées (tableau vide si le mot de passe est valide) */
export function passwordProblems(password: string): string[] {
  const problems = PASSWORD_RULES.filter(rule => !rule.test(password)).map(rule => rule.message)
  if (password.length > PASSWORD_MAX_LENGTH) {
    problems.push(`Le mot de passe ne doit pas dépasser ${PASSWORD_MAX_LENGTH} caractères`)
  }
  return problems
}
