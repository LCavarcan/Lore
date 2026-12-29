import { Link, useParams } from 'react-router'
import { Avatar } from '@/components/ui/Avatar'
import { ErrorNote, Loading } from '@/components/ui/Status'
import { useUserId } from '@/features/auth/hooks'
import { formatMonthYear } from '@/lib/dates'
import { useProfile } from './hooks'

export function ProfilePage() {
  const { username = '' } = useParams()
  const userId = useUserId()
  const profile = useProfile(username)

  if (profile.isPending) return <Loading />
  if (profile.isError)
    return (
      <main className="margem py-16">
        <ErrorNote error={profile.error} onRetry={() => void profile.refetch()} />
      </main>
    )
  if (!profile.data)
    return (
      <main className="margem flex flex-col gap-4 py-16">
        <h1 className="font-voz text-4xl">Perfil não encontrado</h1>
        <p>Ninguém com o nome {username} está disponível para você.</p>
      </main>
    )

  const { displayName, avatarUrl, bio, createdAt, isPrivate } = profile.data
  return (
    <main>
      <header className="border-b-[16px] border-prateleira bg-campo">
        <div className="margem flex flex-wrap items-center gap-6 py-12">
          <Avatar name={displayName} src={avatarUrl} size="lg" />
          <div className="min-w-0 flex-[1_1_16rem]">
            <h1 className="font-voz text-4xl leading-tight break-words sm:text-5xl">{displayName}</h1>
            <p className="mt-1">
              @{profile.data.username}, no LORE desde {formatMonthYear(createdAt)}
              {isPrivate && ', perfil privado'}
            </p>
          </div>
          {profile.data.userId === userId && (
            <Link to="/ajustes" className="inline-flex min-h-11 items-center font-semibold text-destaque-campo underline underline-offset-4">
              Editar perfil
            </Link>
          )}
        </div>
      </header>
      {bio && <p className="margem max-w-prose py-8 text-lg break-words whitespace-pre-line">{bio}</p>}
    </main>
  )
}
