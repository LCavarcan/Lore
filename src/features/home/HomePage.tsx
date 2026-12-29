import { Shelf } from '@/components/shelf/Shelf'
import { currentMonth } from '@/lib/dates'

export function HomePage() {
  return (
    <main>
      <div className="bg-campo">
        <h1 className="margem pt-10 pb-4 font-voz text-4xl leading-tight sm:text-6xl">Sua estante de {currentMonth()}</h1>
      </div>
      <Shelf>
        <p className="max-w-sm self-center text-lg">
          Ainda vazia. Aqui vão ficar os livros, filmes e séries que você registrar.
        </p>
      </Shelf>
      <p className="margem max-w-prose py-10 text-lg">
        O LORE está em construção: a busca de obras chega na próxima etapa, e o diário logo depois. Por enquanto, você já pode
        cuidar do seu perfil.
      </p>
    </main>
  )
}
