/** Códigos lançados pelas funções SQL, com o texto que a pessoa lê. */
const MESSAGES = {
  already_member: 'Sua conta já faz parte do LORE.',
  invite_not_found: 'Não encontramos esse convite. Confira se o link está completo.',
  invite_revoked: 'Esse convite foi cancelado. Peça outro a quem convidou você.',
  invite_expired: 'Esse convite venceu. Peça outro a quem convidou você.',
  invite_used_up: 'Esse convite já foi usado. Peça outro a quem convidou você.',
  username_taken: 'Esse nome de usuário já está em uso.',
  invalid_profile: 'Confira o nome e o nome de usuário.',
  not_allowed: 'Você não tem permissão para fazer isso.',
  network: 'Não foi possível falar com o servidor. Verifique sua conexão e tente de novo.',
  unknown: 'Algo deu errado. Tente de novo em instantes.',
} as const

export type ErrorCode = keyof typeof MESSAGES

export class AppError extends Error {
  readonly code: ErrorCode
  constructor(code: ErrorCode, cause?: unknown) {
    super(MESSAGES[code], { cause })
    this.name = 'AppError'
    this.code = code
  }
}

const isCode = (value: string): value is ErrorCode => Object.hasOwn(MESSAGES, value)

/** Converte qualquer falha do Supabase ou da rede em um AppError. */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error
  const { message = '', code = '' } = (error ?? {}) as { message?: string; code?: string }
  if (isCode(message)) return new AppError(message, error)
  if (code === '23505') return new AppError('username_taken', error)
  if (code === '23514') return new AppError('invalid_profile', error)
  if (code === '42501') return new AppError('not_allowed', error)
  if (/failed to fetch|networkerror|load failed/i.test(message)) return new AppError('network', error)
  return new AppError('unknown', error)
}
