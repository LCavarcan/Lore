/** Verdadeiro para as chaves do Supabase que ignoram a RLS: a nova (sb_secret_) e a antiga (JWT service_role). */
export function isSecretKey(key: string): boolean {
  if (key.trim().startsWith('sb_secret_')) return true
  const payload = key.split('.')[1]
  if (!payload) return false
  try {
    const claims = JSON.parse(atob(payload.replaceAll('-', '+').replaceAll('_', '/'))) as { role?: unknown } | null
    return claims?.role === 'service_role'
  } catch {
    return false
  }
}
