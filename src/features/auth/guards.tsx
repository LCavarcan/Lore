import { Navigate, Outlet } from 'react-router'
import { Button } from '@/components/ui/Button'
import { ErrorNote, Loading } from '@/components/ui/Status'
import { useMembership, useSession, useSignOut } from './hooks'

/** Conveniência de navegação. A proteção de verdade são as políticas RLS. */
export function RequireSession() {
  const session = useSession()
  if (session === undefined) return <Loading />
  return session ? <Outlet /> : <Navigate to="/entrar" replace />
}

export function RequireMember() {
  const membership = useMembership()
  if (membership.isPending) return <Loading />
  if (membership.isError)
    return (
      <main className="margem py-16">
        <ErrorNote error={membership.error} onRetry={() => void membership.refetch()} />
      </main>
    )
  if (!membership.data) return <Navigate to="/boas-vindas" replace />
  if (membership.data.status === 'suspended') return <Suspended />
  return <Outlet />
}

export function RequireAdmin() {
  const membership = useMembership()
  return membership.data?.role === 'admin' ? <Outlet /> : <Navigate to="/" replace />
}

function Suspended() {
  const signOut = useSignOut()
  return (
    <main className="margem flex flex-col items-start gap-5 py-16">
      <h1 className="font-voz text-4xl">Seu acesso está suspenso</h1>
      <p className="max-w-prose">Fale com quem administra o LORE para saber o motivo ou pedir a reativação.</p>
      <Button variant="outline" onClick={() => signOut.mutate()}>
        Sair
      </Button>
    </main>
  )
}
