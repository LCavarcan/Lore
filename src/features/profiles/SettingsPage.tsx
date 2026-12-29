import { zodResolver } from '@hookform/resolvers/zod'
import { useRef } from 'react'
import { useForm } from 'react-hook-form'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Checkbox, Field } from '@/components/ui/Field'
import { ErrorNote, Loading, Notice } from '@/components/ui/Status'
import { useSignOut } from '@/features/auth/hooks'
import { toAppError } from '@/lib/errors'
import { setTheme, useTheme } from '@/lib/theme'
import { useMyProfile, useReplaceAvatar, useUpdateProfile } from './hooks'
import { ImageError } from './image'
import type { Profile } from './repository'
import { profileSchema } from './schemas'

export function SettingsPage() {
  const profile = useMyProfile()
  const theme = useTheme()
  const signOut = useSignOut()
  return (
    <main className="margem flex max-w-3xl flex-col gap-10 py-10">
      <h1 className="font-voz text-4xl">Ajustes</h1>
      {profile.isPending && <Loading />}
      {profile.isError && <ErrorNote error={profile.error} onRetry={() => void profile.refetch()} />}
      {profile.data && (
        <>
          <AvatarSection profile={profile.data} />
          <ProfileForm profile={profile.data} />
        </>
      )}
      <section className="flex flex-col items-start gap-5 border-t border-linha pt-8">
        <h2 className="font-voz text-2xl">Neste aparelho</h2>
        <Checkbox label="Modo escuro" checked={theme === 'escuro'} onChange={(event) => setTheme(event.target.checked ? 'escuro' : 'claro')} />
        <Button variant="outline" busy={signOut.isPending} onClick={() => signOut.mutate()}>
          Sair da conta
        </Button>
        {signOut.isError && <ErrorNote error={signOut.error} />}
      </section>
    </main>
  )
}

function AvatarSection({ profile }: { profile: Profile }) {
  const replace = useReplaceAvatar(profile)
  const input = useRef<HTMLInputElement>(null)
  return (
    <section aria-label="Foto de perfil" className="flex flex-wrap items-center gap-5">
      <Avatar name={profile.displayName} src={profile.avatarUrl} size="lg" />
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label="Escolher foto"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) replace.mutate(file)
          event.target.value = ''
        }}
      />
      <Button variant="outline" busy={replace.isPending} onClick={() => input.current?.click()}>
        {profile.avatarUrl ? 'Trocar foto' : 'Adicionar foto'}
      </Button>
      {profile.avatarUrl && (
        <Button variant="quiet" disabled={replace.isPending} onClick={() => replace.mutate(null)}>
          Remover
        </Button>
      )}
      {replace.error instanceof ImageError ? (
        <p role="alert" className="w-full font-semibold text-erro">
          {replace.error.message}
        </p>
      ) : (
        replace.isError && <ErrorNote error={replace.error} />
      )}
    </section>
  )
}

function ProfileForm({ profile }: { profile: Profile }) {
  const update = useUpdateProfile()
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: profile.username,
      displayName: profile.displayName,
      bio: profile.bio,
      isPrivate: profile.isPrivate,
      defaultVisibility: profile.defaultVisibility,
    },
  })
  const { errors } = formState
  const submit = handleSubmit((input) =>
    update.mutate(input, {
      onError: (error) => {
        const { code, message } = toAppError(error)
        if (code === 'username_taken') setError('username', { message }, { shouldFocus: true })
      },
    }),
  )

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="flex max-w-lg flex-col gap-6">
      <Field label="Nome" error={errors.displayName?.message}>
        {(control) => <input {...control} {...register('displayName')} autoComplete="name" />}
      </Field>
      <Field label="Nome de usuário" hint="Mudar o nome de usuário muda o endereço do seu perfil." error={errors.username?.message}>
        {(control) => <input {...control} {...register('username')} autoComplete="username" autoCapitalize="none" spellCheck={false} />}
      </Field>
      <Field label="Biografia" error={errors.bio?.message}>
        {(control) => <textarea {...control} {...register('bio')} rows={4} />}
      </Field>
      <h2 className="font-voz text-2xl">Privacidade</h2>
      <Checkbox
        label="Perfil privado"
        hint="Novos seguidores precisam da sua aprovação. Quem não segue você vê só seu nome, foto e biografia."
        {...register('isPrivate')}
      />
      <Field label="Quem vê seus novos registros" hint="Você poderá mudar em cada registro, quando o diário chegar.">
        {(control) => (
          <select {...control} {...register('defaultVisibility')}>
            <option value="members">Todos no LORE</option>
            <option value="followers">Só seguidores aprovados</option>
            <option value="private">Só eu</option>
          </select>
        )}
      </Field>
      {update.isError && !errors.username && <ErrorNote error={update.error} />}
      {update.isSuccess && !formState.isDirty && <Notice>Perfil salvo.</Notice>}
      <Button type="submit" busy={update.isPending} className="self-start">
        Salvar
      </Button>
    </form>
  )
}
