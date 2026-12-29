import type { ButtonHTMLAttributes } from 'react'
import { cx } from '@/lib/cx'

const VARIANTS = {
  primary: 'bg-destaque text-sobre-destaque hover:opacity-90',
  outline: 'border border-controle text-texto hover:border-texto',
  quiet: 'text-destaque underline-offset-4 hover:underline px-0',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS; busy?: boolean }

export function Button({ variant = 'primary', busy = false, type = 'button', className, disabled, ...rest }: Props) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cx(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-peca px-5 font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTS[variant],
        className,
      )}
      {...rest}
    />
  )
}
