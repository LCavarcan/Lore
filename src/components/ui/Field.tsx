import { useId, type ComponentProps, type ReactNode } from 'react'
import { cx } from '@/lib/cx'

export const controlClass =
  'min-h-11 w-full rounded-peca border border-controle bg-fundo px-3 py-2 text-base text-texto aria-invalid:border-erro'

type ControlProps = { id: string; 'aria-describedby'?: string; 'aria-invalid'?: true; className: string }
type Props = { label: string; hint?: ReactNode; error?: string | undefined; children: (control: ControlProps) => ReactNode }

/** Liga rótulo, dica e erro ao controle para leitores de tela. */
export function Field({ label, hint, error, children }: Props) {
  const id = useId()
  const described = [hint && `${id}-dica`, error && `${id}-erro`].filter(Boolean).join(' ')
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children({
        id,
        className: controlClass,
        ...(described && { 'aria-describedby': described }),
        ...(error && { 'aria-invalid': true as const }),
      })}
      {hint && (
        <p id={`${id}-dica`} className="text-sm text-suave">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-erro`} role="alert" className="text-sm font-semibold text-erro">
          {error}
        </p>
      )}
    </div>
  )
}

export function Checkbox({ label, hint, className, ...rest }: ComponentProps<'input'> & { label: string; hint?: string }) {
  const id = useId()
  return (
    <div className={cx('flex items-start gap-3', className)}>
      <input id={id} type="checkbox" className="mt-0.5 size-6 shrink-0 accent-cobalto" {...(hint && { 'aria-describedby': `${id}-dica` })} {...rest} />
      <div>
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        {hint && (
          <p id={`${id}-dica`} className="text-sm text-suave">
            {hint}
          </p>
        )}
      </div>
    </div>
  )
}
