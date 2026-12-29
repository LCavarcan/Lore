# Roadmap

- **Fase 0, fechamento** (concluída): documentação em `docs/` e direção visual escolhida.
- **Fase 1, Fundação:** teste de login → projeto e CI → membros, convites, perfis e RLS → deploy → backup. *Pronta quando* um convidado entra e um não convidado não lê nada.
- **Fase 2, Catálogo** (depende da 1): TMDB → Open Library → Google Books → busca → detalhes. *Pronta quando* a mesma obra nunca duplica.
- **Fase 3, Experiência pessoal** (depende da 2): biblioteca → diário → reviews → progresso. *Pronta quando* reassistir e reler preservam o histórico.
- **Fase 4, Social** (depende da 3): seguir e bloquear → feed → curtidas e comentários → listas. *Pronta quando* os testes provam que nada privado vaza.
- **Fase 5, Descoberta** (depende da 3 e da 4): estatísticas → explorar → retrospectiva.
- **Fase 6, Finalização:** auditoria de segurança e acessibilidade, PWA offline básico, exportar e excluir conta.
- **Testes:** Vitest e Testing Library na interface, pgTAP na RLS, Playwright nas jornadas. O E2E usa contas de teste locais; o login Google real é verificado manualmente.
