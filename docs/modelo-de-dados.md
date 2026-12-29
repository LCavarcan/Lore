# Modelo de dados

Modelo conceitual aprovado. As colunas, restrições e políticas definitivas serão as das migrações em `supabase/migrations/`, a partir da Fase 1.

```mermaid
erDiagram
  profiles ||--|| members : "papel e status"
  members ||--o{ invitations : cria
  invitations ||--o{ invitation_redemptions : usa
  media_items ||--o{ media_external_ids : "id por fonte"
  media_items ||--o| movie_details : filme
  media_items ||--o| series_details : serie
  media_items ||--o{ book_editions : edicoes
  media_items ||--o{ seasons : temporadas
  seasons ||--o{ episodes : episodios
  media_items ||--o{ media_credits : creditos
  media_people ||--o{ media_credits : "autor, diretor, elenco"
  media_items ||--o{ media_genres : tem
  genres ||--o{ media_genres : classifica
  profiles ||--o{ user_library : possui
  media_items ||--o{ user_library : "status atual"
  profiles ||--o{ activity_logs : registra
  media_items ||--o{ activity_logs : "cada experiencia"
  episodes ||--o{ activity_logs : "episodio visto"
  profiles ||--o{ reading_progress : "cada leitura"
  book_editions ||--o{ reading_progress : "paginas"
  reading_progress ||--o{ activity_logs : sessoes
  activity_logs ||--o| reviews : "review opcional"
  profiles ||--o{ reviews : escreve
  media_items ||--o{ reviews : recebe
  reviews ||--o{ review_tags : tem
  tags ||--o{ review_tags : marca
  profiles ||--o{ user_favorites : destaca
  profiles ||--o{ follows : segue
  profiles ||--o{ blocks : bloqueia
  profiles ||--o{ lists : cria
  lists ||--o{ list_items : ordena
  profiles ||--o{ likes : curte
  profiles ||--o{ comments : comenta
```

- **Status e histórico:** `user_library` tem uma linha por usuário e obra; `activity_logs` aceita quantas forem necessárias.
- **Nota, texto, spoiler e tags** ficam em `reviews`, com vínculo opcional à atividade. A nota é um inteiro de 1 a 10 (meias estrelas); a mais recente é a nota atual.
- **Releituras:** cada leitura é uma linha em `reading_progress`, com início, fim e página.
- **Progresso de séries:** calculado a partir dos episódios registrados, sem tabela `series_progress`.
- **Autores e elenco:** `media_authors` vira `media_credits` com função, servindo a qualquer tipo de mídia.
- **Favorito:** um por usuário e obra, em `user_favorites`; diário e review acionam o mesmo registro.
- **Curtidas e comentários:** apontam para atividade, review ou lista com FKs reais e uma restrição que exige exatamente um alvo.
- **Deduplicação:** único por fonte + tipo + ID externo, e por ISBN-13 na edição. Livros criados por membros guardam a origem "manual" e quem os criou.
- **Novos tipos (jogos, podcasts):** uma linha no cadastro de tipos e, se preciso, uma tabela de detalhes.
- **Exclusão:** apagar a conta remove os dados pessoais em cascata; o catálogo permanece.
- **Índices iniciais:** atividades por usuário e data, reviews por obra e data, follows nos dois sentidos, busca textual em títulos.

## Visibilidade

- Três níveis: membros, seguidores aprovados e só eu.
- Bloqueio vale nos dois sentidos e desfaz o relacionamento de seguir.
- Agregados públicos (como a nota média) consideram apenas registros visíveis a todos os membros.
