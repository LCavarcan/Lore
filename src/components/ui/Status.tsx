import type { ReactNode } from 'react'
import { toAppError } from '@/lib/errors'
import { Button } from './Button'

export function Loading({ label = 'Carregando' }: { label?: string }) {
  return (
    <p role="status" className="margem py-16 text-center text-suave">
      {label}…
    </p>
  )
}

export function ErrorNote({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-4 rounded-peca border border-erro px-4 py-3">
      <p className="font-semibold text-erro">{toAppError(error).message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Tentar de novo
        </Button>
      )}
    </div>
  )
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="rounded-peca bg-cobalto px-4 py-3 text-branco">
      {children}
    </div>
  )
}
