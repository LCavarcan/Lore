# Progresso

## Fase 0: arquitetura e planejamento (concluída em 29/12/2026)

- [x] Stack, custos e termos das integrações verificados
- [x] Arquitetura, modelo de dados e estrutura de pastas documentados
- [x] Cinco decisões aprovadas
- [x] Direção visual escolhida: Mistura

## Fase 1: fundação (em andamento)

- [x] Projeto React com TypeScript estrito, lint, testes e identidade visual nos modos claro e escuro
- [x] Banco: membros, perfis, seguidores, bloqueios e convites, com RLS em todas as tabelas
- [x] Telas: login, resgate de convite, perfil, ajustes, administração de convites
- [x] Testes: unidade e interface (Vitest), RLS (pgTAP), jornadas em desktop e celular (Playwright), sob a CSP de produção
- [x] Workflow de CI escrito
- [ ] CI executado no GitHub (depende do primeiro push)
- [ ] Login Google real testado (depende do Google Cloud)
- [ ] Deploy no Supabase e no Cloudflare Pages
- [ ] Backup semanal criptografado, com restauração testada
- [ ] Limpeza periódica de contas sem convite (decisão 0004)

Decisões de implementação:

- TypeScript fica na versão 6.0 até o `typescript-eslint` aceitar a 7.
- shadcn/ui entra quando houver o primeiro componente complexo (diálogo, menu). Botão e campos atuais são nativos.
- Fotos de perfil ficam em bucket de leitura pública com nome aleatório: quem tiver a URL exata vê a imagem.
- Seguidores e bloqueios já existem e são testados no banco; as telas chegam na Fase 4.

## Pendências para as próximas fases

- [ ] Chave da API do TMDB (Fase 2)
- [ ] E-mail de contato para o Open Library (Fase 2)
- [ ] Amostra de cerca de 30 livros, com edições brasileiras (Fase 2)
