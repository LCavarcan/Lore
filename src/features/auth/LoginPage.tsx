import { Navigate } from 'react-router'
import { DecorativeShelf } from '@/components/shelf/Shelf'
import { Button } from '@/components/ui/Button'
import { ErrorNote, Loading, Notice } from '@/components/ui/Status'
import { pendingInvite } from '@/features/invitations/pendingInvite'
import { useGoogleEnabled, useSession, useSignIn } from './hooks'

export function LoginPage() {
  const session = useSession()
  const google = useGoogleEnabled()
  const signIn = useSignIn()
  const invited = pendingInvite.get() !== null

  if (session === undefined) return <Loading />
  if (session) return <Navigate to="/" replace />

  return (
    <main className="flex min-h-dvh flex-col">
      <div className="bg-campo">
        <p className="margem pt-8 font-obra text-6xl leading-none font-black text-destaque-campo">LORE</p>
      </div>
      <DecorativeShelf />
      <div className="margem grid gap-x-16 gap-y-6 py-10 lg:grid-cols-[3fr_2fr] lg:items-center">
        <h1 className="max-w-xl font-voz text-4xl leading-tight sm:text-5xl">
          {invited ? 'Você foi convidado para o LORE' : 'Os livros, filmes e séries que passaram por você'}
        </h1>
        <div className="flex flex-col items-start gap-6">
        <p className="max-w-prose text-lg">
          {invited
            ? 'Entre com sua conta Google para aceitar o convite e criar seu perfil.'
            : 'Um lugar só para convidados. Para criar uma conta, você precisa de um convite de quem já está aqui.'}
        </p>
        {google.data === false && (
          <Notice>O login com Google ainda não foi configurado neste ambiente. Veja docs/configuracao.md.</Notice>
        )}
        {google.isError && <ErrorNote error={google.error} onRetry={() => void google.refetch()} />}
        {signIn.isError && <ErrorNote error={signIn.error} />}
        <Button busy={signIn.isPending} disabled={google.data !== true} onClick={() => signIn.mutate()}>
          Entrar com Google
        </Button>
        </div>
      </div>
    </main>
  )
}
