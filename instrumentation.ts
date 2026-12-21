/**
 * Exécuté une fois au démarrage du serveur Next.js.
 * Valide les variables d'environnement : une configuration incomplète arrête le démarrage
 * avec la liste des variables à corriger, au lieu d'erreurs obscures plus tard.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { getEnv } = await import('./lib/env')
    getEnv()
  }
}
