import type { Session } from '@supabase/supabase-js'
import { useMutation, useQuery } from '@tanstack/react-query'
import { createContext, useContext } from 'react'
import { authRepository } from './repository'

/** undefined: ainda carregando; null: sem sessão. */
export const SessionContext = createContext<Session | null | undefined>(undefined)
export const useSession = () => useContext(SessionContext)

export function useUserId() {
  const session = useSession()
  if (!session) throw new Error('useUserId exige uma rota protegida')
  return session.user.id
}

export const membershipKey = (userId: string | undefined) => ['membership', userId]

export function useMembership() {
  const userId = useSession()?.user.id
  return useQuery({
    queryKey: membershipKey(userId),
    queryFn: () => authRepository.getMembership(userId!),
    enabled: Boolean(userId),
  })
}

export const useGoogleEnabled = () =>
  useQuery({ queryKey: ['google-enabled'], queryFn: authRepository.isGoogleEnabled, staleTime: Infinity })

export const useSignIn = () => useMutation({ mutationFn: authRepository.signInWithGoogle })
export const useSignOut = () => useMutation({ mutationFn: authRepository.signOut })
