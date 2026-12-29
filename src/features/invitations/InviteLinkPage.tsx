import { Navigate, useLocation } from 'react-router'
import { useSession } from '@/features/auth/hooks'
import { Loading } from '@/components/ui/Status'
import { extractToken, pendingInvite } from './pendingInvite'

/** Destino do link de convite: guarda o token e segue para o login ou para o cadastro. */
export function InviteLinkPage() {
  const { hash } = useLocation()
  const session = useSession()
  const token = extractToken(hash)
  if (token) pendingInvite.set(token)
  if (session === undefined) return <Loading />
  return <Navigate to={session ? '/boas-vindas' : '/entrar'} replace />
}
