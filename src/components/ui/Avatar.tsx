const SIZES = { sm: 'size-9 text-base', lg: 'size-28 text-5xl' }

export function Avatar({ name, src, size = 'sm' }: { name: string; src: string | null; size?: keyof typeof SIZES }) {
  const base = `${SIZES[size]} shrink-0 rounded-full`
  // Decorativo: o nome sempre aparece em texto ao lado ou no rótulo do link.
  if (src) return <img src={src} alt="" className={`${base} object-cover`} />
  return (
    <span aria-hidden="true" className={`${base} inline-flex items-center justify-center bg-cobalto font-bold text-branco`}>
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
