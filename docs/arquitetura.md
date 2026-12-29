# Arquitetura

Versão aprovada em 29/12/2026. As razões das escolhas estão em [decisoes/](decisoes/).

## Visão geral

- **Frontend:** React, TypeScript strict, Vite, React Router, Tailwind, shadcn/ui, TanStack Query, React Hook Form, Zod e PWA.
- **Dados pessoais e sociais:** o navegador fala direto com o Supabase, e a RLS decide o acesso.
- **Operações com várias etapas** (resgatar convite, registrar atividade, feed, estatísticas): funções SQL chamadas por RPC.
- **Catálogo:** só a Edge Function `catalog` grava. Usuários têm leitura, o que impede adulteração.
- **Imagens:** posters e capas vêm direto do TMDB e do Open Library. O Storage guarda só avatares, capas de listas e capas de livros criados por membros.
- **Fora da v1:** Realtime, filas, SSR e tabela de feed pré-calculado.

## Diagrama

```text
 Navegador / PWA  <---- arquivos estáticos ---- Cloudflare Pages
   |        |
   |        +-- login OAuth --> Supabase Auth <--> Google
   +-- dados (JWT + RLS) ----> PostgreSQL + Storage
   |                               ^
   +-- busca / importação --> Edge Function "catalog"
                                   |-- TMDB           (grava, renova < 6 meses)
                                   |-- Open Library   (grava)
                                   +-- Google Books   (só ao vivo)

 GitHub Actions: lint, testes, migrações, backup semanal criptografado
```

## Análise que orientou o desenho

- **Bem escolhido:** SPA estática, Postgres com RLS e catálogo global separado das bibliotecas pessoais.
- **Privacidade não pode esperar a Fase 4.** Visibilidade, bloqueio e RLS entram no banco desde o início; a Fase 4 só adiciona as telas.
- **Testes, deploy, responsividade e acessibilidade também não ficam para o fim.** Valem em toda fase; a Fase 6 é auditoria e acabamento.
- **Obra e edição são coisas diferentes.** Reviews pertencem à obra; ISBN, editora e páginas pertencem à edição. Sem essa separação, haveria duplicatas e percentual de leitura errado.
- **A nota aparece em dois lugares na especificação** (diário e review). Ela ficará em um só, para nunca divergir.
- **"Livros populares" não tem boa fonte externa confirmada.** Começa com a popularidade dentro do LORE.

## Estrutura de diretórios

```text
src/
  app/            rotas, providers, layouts
  features/       auth, invitations, profiles, catalog, library, diary,
                  reviews, social, feed, lists, explore, stats, recap
                  (cada uma: components, pages, hooks, repository, schemas)
  components/ui/  shadcn adaptado à identidade LORE
  lib/            cliente Supabase, erros, datas, configuração
supabase/
  migrations/     SQL versionado
  functions/catalog/providers/   tmdb, open-library, google-books
  tests/          pgTAP para RLS e funções
e2e/              Playwright
docs/             arquitetura, ER, decisões (ADRs), progresso, operação
```

Componentes não acessam o Supabase diretamente: componente → hook → repositório.

## Autenticação e convites

- **Integração:** provedor Google nativo do Supabase, só com os escopos básicos (`openid`, e-mail e perfil). O LORE nunca recebe a senha.
- **Sem revisão obrigatória do Google:** com esses escopos não há limite de 100 usuários de teste, nem aviso de app não verificado, nem expiração em 7 dias.
- **Limitação visual:** a tela de login do Google mostra o endereço `<projeto>.supabase.co` em vez de "LORE". Exibir nome e logo exige verificação da marca e domínio próprio, que é pago; fica fora da v1.
- **Teste no início da Fase 1:** login real, logout e renovação de sessão, em local e em produção.
- **Trocar ou somar provedores depois** (Microsoft, por exemplo) é possível, mas pode duplicar identidades; será tratado como mudança planejada.
- **Convite:** link com token aleatório longo; o banco guarda só o hash, com validade, limite de usos e revogação. O resgate cria membro e perfil em uma transação.
- **Barreira real:** toda política RLS exige membro ativo, então a proteção não depende da interface.
- **Primeiro admin:** script SQL executado uma vez por você no painel. O papel fica em `members`, que o usuário não consegue editar.

## Catálogos externos

- **Contrato comum por provedor:** `search`, `getDetails` e, para séries, `getSeason`.
- **Fluxo:** busca local e externa; a obra só é gravada quando alguém a abre ou adiciona. Episódios são carregados por temporada.
- **TMDB:** cache máximo de 6 meses, então uma rotina renova os itens por volta do 5º mês. Exige logo e aviso na página "Sobre", e proíbe uso com IA e uso comercial sem contrato.
- **Open Library:** 3 requisições/s com identificação (nome do app e e-mail), 1/s sem ela. Capas por CoverID, que escapa do limite de 100 por IP a cada 5 minutos.
- **Google Books:** amplia a busca. Ao escolher um resultado, procuramos o ISBN no Open Library. Se não existir, abre o cadastro manual só com o ISBN preenchido.
- **Livro criado por membro:** também acessível direto da busca sem resultado. Pede título e autor; ISBN, editora, páginas, sinopse e capa são opcionais. Antes de salvar, mostra livros parecidos para evitar duplicatas. Quem criou e o admin podem editar; só o admin exclui ou mescla.
- **Proteções:** só membros ativos, limite por usuário, timeout e mensagem clara se uma fonte cair, sem derrubar as demais.

## Riscos

- **Pouca cobertura de edições brasileiras no Open Library:** testar com cerca de 30 livros seus antes de construir a Fase 2.
- **Médias revelarem notas privadas:** agregados públicos ignoram registros não públicos.
- **Perder acesso ao projeto Google Cloud derruba o login:** responsável, configuração e troca do segredo documentados em `docs/`.
- **Monetizar no futuro:** exigiria contrato com o TMDB e revisão dos termos do Google.

## Fontes

- Supabase: [preços](https://supabase.com/pricing), [login Google](https://supabase.com/docs/guides/auth/social-login/auth-google), [pausa](https://supabase.com/docs/guides/platform/free-project-pausing)
- Google: [público e limites do app](https://support.google.com/cloud/answer/15549945), [verificação da marca](https://developers.google.com/identity/protocols/oauth2/production-readiness/brand-verification)
- Catálogos: [termos TMDB](https://www.themoviedb.org/api-terms-of-use), [limites TMDB](https://developer.themoviedb.org/docs/rate-limiting), [termos Google](https://developers.google.com/terms), [Open Library](https://openlibrary.org/developers/api), [capas](https://openlibrary.org/dev/docs/api/covers)
- Cloudflare: [limites do Pages](https://developers.cloudflare.com/pages/platform/limits/)
