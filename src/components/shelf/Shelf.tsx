import type { ReactNode } from 'react'

// Pares de fundo e texto com contraste de pelo menos 4,5.
const SPINES = [
  'bg-[#12504f] text-[#f4ecd8]',
  'bg-[#f2b84b] text-[#2a2530]',
  'bg-[#a63d2b] text-[#ffffff]',
  'bg-[#5a4b8c] text-[#ffffff]',
  'bg-[#6b2f28] text-[#fbe3d2]',
  'bg-[#2438c9] text-[#ffffff]',
  'bg-[#fdeaee] text-[#2b0d18]',
]
const HEIGHTS = ['h-[82%]', 'h-[70%]', 'h-[94%]', 'h-[76%]', 'h-[88%]', 'h-[66%]']
const WIDTHS = ['w-12', 'w-10', 'w-14', 'w-11', 'w-13']

export function Spine({ title, index }: { title: string; index: number }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-t-[3px] font-voz text-lg whitespace-nowrap shadow-[inset_-5px_0_0_rgb(0_0_0/0.14)] [writing-mode:vertical-rl] ${SPINES[index % SPINES.length]} ${HEIGHTS[index % HEIGHTS.length]} ${WIDTHS[index % WIDTHS.length]}`}
    >
      {title}
    </span>
  )
}

/** Campo da estante com a prateleira embaixo. */
export function Shelf({ children }: { children: ReactNode }) {
  return (
    <div className="bg-campo">
      <div className="margem flex h-60 items-end gap-2 overflow-hidden sm:h-72">{children}</div>
      <div className="h-4 bg-prateleira" />
    </div>
  )
}

const CLASSICS = [
  'Dom Casmurro', 'Senhora', 'Quincas Borba', 'Iracema', 'O Cortiço', 'Helena', 'O Ateneu', 'Lucíola', 'Inocência',
  'Úrsula', 'O Guarani', 'Clara dos Anjos', 'Esaú e Jacó', 'A Moreninha', 'O Alienista', 'Til', 'Os Sertões',
  'Iaiá Garcia', 'Canaã', 'Bom-Crioulo', 'O Mulato', 'Ubirajara', 'Triste Fim', 'Memorial de Aires',
]

/** Estante ilustrativa das telas de entrada. */
export const DecorativeShelf = () => (
  <div aria-hidden="true">
    <Shelf>
      {CLASSICS.map((title, index) => (
        <Spine key={title} title={title} index={index} />
      ))}
    </Shelf>
  </div>
)
