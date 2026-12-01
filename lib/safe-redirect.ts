/**
 * N'accepte qu'un chemin interne (« /xxx ») comme destination après connexion :
 * empêche les redirections ouvertes vers un site externe (//evil.com, https://…).
 */
export function safeInternalPath(value: string | null | undefined, fallback = '/dashboard'): string {
  if (!value) return fallback
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback
  return value
}
