import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Navigate } from 'react-router'
import { DecorativeShelf } from '@/components/shelf/Shelf'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { ErrorNote, Loading } from '@/components/ui/Status'
import { useMembership, useSession, useSignOut } from '@/features/auth/hooks'
import { toAppError } from '@/lib/errors'
import { useRedeemInvitation } from './hooks'
import { pendingInvite } from './pendingInvite'
import { redeemSchema } from './schemas'

export function WelcomePage() {
  const session = useSession()
  const membership = useMembership()
  const redeem = useRedeemInvitation()
  const signOut = useSignOut()
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(redeemSchema),
    defaultValues: { token: pendingInvite.get() ?? '', username: '', displayName: '' },
  })

  if (membership.isPending) return <Loading />
  if (membership.data) return <Navigate to="/" replace />

  const submit = handleSubmit((input) =>
    redeem.mutate(input, {
      onError: (error) => {
        const { code, message } = toAppError(error)
        if (code === 'username_taken') setError('username', { message }, { shouldFocus: true })
        else if (code.startsWith('invite_')) setError('token', { message }, { shouldFocus: true })
      },
    }),
  )
  const { errors } = formState
  const generalError = redeem.isError && !errors.username && !errors.token

  return (
    <main>
      <DecorativeShelf />
      <div className="margem py-10">
        <form onSubmit={(event) => void submit(event)} noValidate className="flex max-w-lg flex-col gap-6">
          <h1 className="font-voz text-4xl leading-tight">Crie seu perfil</h1>
          <p>
            Você entrou como <strong className="break-all">{session?.user.email}</strong>. Seus amigos verão só o nome e o nome de
            usuário que escolher aqui.
          </p>
          <Field label="Convite" hint="O link que você recebeu, ou só o código." error={errors.token?.message}>
            {(control) => <input {...control} {...register('token')} autoComplete="off" spellCheck={false} />}
          </Field>
          <Field label="Nome" error={errors.displayName?.message}>
            {(control) => <input {...control} {...register('displayName')} autoComplete="name" />}
          </Field>
          <Field
            label="Nome de usuário"
            hint="De 3 a 24 caracteres: letras sem acento, números, ponto e sublinhado."
            error={errors.username?.message}
          >
            {(control) => (
              <input {...control} {...register('username')} autoComplete="username" autoCapitalize="none" spellCheck={false} />
            )}
          </Field>
          {generalError && <ErrorNote error={redeem.error} />}
          <div className="flex flex-wrap gap-4">
            <Button type="submit" busy={redeem.isPending}>
              Entrar no LORE
            </Button>
            <Button variant="outline" onClick={() => signOut.mutate()}>
              Usar outra conta
            </Button>
          </div>
        </form>
      </div>
    </main>
  )
}
