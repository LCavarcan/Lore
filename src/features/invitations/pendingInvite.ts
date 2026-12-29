const KEY = 'lore:convite'

/** Guarda o convite enquanto a pessoa vai ao Google e volta. */
export const pendingInvite = {
  get(): string | null {
    try {
      return sessionStorage.getItem(KEY)
    } catch {
      return null
    }
  },
  set(token: string) {
    try {
      sessionStorage.setItem(KEY, token)
    } catch {
      // Sem armazenamento, a pessoa cola o convite na tela de boas-vindas.
    }
  },
  clear() {
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      // Nada a limpar.
    }
  },
}

/** O token vai depois do # para nunca chegar a servidores nem a registros de acesso. */
export const inviteLink = (token: string, origin = window.location.origin) => `${origin}/convite#${token}`

/** Aceita o link inteiro ou só o código. */
export function extractToken(input: string): string {
  const value = input.trim()
  return value.includes('#') ? value.slice(value.lastIndexOf('#') + 1) : value
}
