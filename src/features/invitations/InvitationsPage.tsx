import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { controlClass, Field } from '@/components/ui/Field'
import { ErrorNote, Loading } from '@/components/ui/Status'
import { formatDay } from '@/lib/dates'
import { useCreateInvitation, useInvitations, useRevokeInvitation } from './hooks'
import { inviteLink } from './pendingInvite'
import { invitationState, type Invitation } from './repository'
import { createInvitationSchema } from './schemas'

export function InvitationsPage() {
  return (
    <main className="margem flex flex-wrap gap-x-16 gap-y-12 py-10">
      <CreateInvitation />
      <InvitationList />
    </main>
  )
}

function CreateInvitation() {
  const create = useCreateInvitation()
  const { register, handleSubmit, formState, reset } = useForm({
    resolver: zodResolver(createInvitationSchema),
    defaultValues: { note: '', maxUses: '1', validDays: '7' },
  })
  const { errors } = formState
  const submit = handleSubmit((input) => create.mutate(input, { onSuccess: () => reset() }))

  return (
    <section className="flex w-full max-w-md flex-col gap-6">
      <h1 className="font-voz text-4xl">Convites</h1>
      <form onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-5">
        <Field label="Para quem é" hint="Só você vê. Ajuda a lembrar depois." error={errors.note?.message}>
          {(control) => <input {...control} {...register('note')} autoComplete="off" />}
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Pessoas" error={errors.maxUses?.message}>
            {(control) => <input {...control} {...register('maxUses')} type="number" min={1} max={50} />}
          </Field>
          <Field label="Dias de validade" error={errors.validDays?.message}>
            {(control) => <input {...control} {...register('validDays')} type="number" min={1} max={90} />}
          </Field>
        </div>
        {create.isError && <ErrorNote error={create.error} />}
        <Button type="submit" busy={create.isPending} className="self-start">
          Criar convite
        </Button>
      </form>
      {create.data && <NewLink key={create.data} link={inviteLink(create.data)} />}
    </section>
  )
}

function NewLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div className="flex flex-col gap-3 rounded-peca border border-destaque p-4">
      <label htmlFor="novo-convite" className="font-semibold">
        Link do convite
      </label>
      <input id="novo-convite" readOnly value={link} className={controlClass} onFocus={(event) => event.target.select()} />
      <p className="text-sm text-suave">Copie agora. Por segurança, o link não aparece de novo.</p>
      <Button variant="outline" className="self-start" onClick={() => void copy()}>
        <span aria-live="polite">{copied ? 'Copiado' : 'Copiar link'}</span>
      </Button>
    </div>
  )
}

function InvitationList() {
  const invitations = useInvitations()
  return (
    <section className="min-w-0 flex-[1_1_20rem]">
      <h2 className="mb-2 font-voz text-2xl">Criados até agora</h2>
      {invitations.isPending && <Loading />}
      {invitations.isError && <ErrorNote error={invitations.error} onRetry={() => void invitations.refetch()} />}
      {invitations.data?.length === 0 && <p className="text-suave">Nenhum convite ainda.</p>}
      <ul>{invitations.data?.map((invitation) => <InvitationRow key={invitation.id} invitation={invitation} />)}</ul>
    </section>
  )
}

const STATE_LABEL = { ativo: 'Ativo', usado: 'Usado', vencido: 'Vencido', cancelado: 'Cancelado' }

function InvitationRow({ invitation }: { invitation: Invitation }) {
  const revoke = useRevokeInvitation()
  const state = invitationState(invitation)
  const name = invitation.note || 'Sem anotação'
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 border-t border-linha py-4">
      <div className="min-w-0">
        <p className="font-semibold break-words">{name}</p>
        <p className="text-sm text-suave">
          {STATE_LABEL[state]}, {invitation.use_count} de {invitation.max_uses}{' '}
          {invitation.max_uses === 1 ? 'uso' : 'usos'}, vence em {formatDay(invitation.expires_at)}
        </p>
        {revoke.isError && <ErrorNote error={revoke.error} />}
      </div>
      {state === 'ativo' && (
        <Button variant="outline" busy={revoke.isPending} aria-label={`Cancelar convite: ${name}`} onClick={() => revoke.mutate(invitation.id)}>
          Cancelar
        </Button>
      )}
    </li>
  )
}
