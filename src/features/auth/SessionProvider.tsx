import type { Session } from '@supabase/supabase-js'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { authRepository } from './repository'
import { SessionContext } from './hooks'

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const queryClient = useQueryClient()
  const lastUser = useRef<string | undefined>(undefined)

  useEffect(
    () =>
      authRepository.onSessionChange((next) => {
        // Troca de conta ou saída: nenhum dado da pessoa anterior pode sobrar no cache.
        if (lastUser.current && lastUser.current !== next?.user.id) queryClient.clear()
        lastUser.current = next?.user.id
        setSession(next)
      }),
    [queryClient],
  )

  return <SessionContext value={session}>{children}</SessionContext>
}
