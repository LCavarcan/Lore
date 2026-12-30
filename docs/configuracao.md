# Configuração

## Desenvolvimento local

Requisitos: Node 22 ou mais recente e Docker em execução. O Docker só é usado para o Supabase local; não vai para produção.

```sh
npm ci
npm run db:start          # sobe Postgres, autenticação e armazenamento locais
node scripts/env-local.mjs # cria .env.local com o endereço e a chave pública locais
npm run dev               # http://localhost:5173
```

| Comando | O que faz |
|---|---|
| `npm run lint`, `npm run typecheck`, `npm test` | Verificações de código |
| `npm run test:db` | Testes de RLS e funções SQL (pgTAP) |
| `npm run test:e2e` | Jornadas no navegador, contra o Supabase local |
| `npm run db:reset` | Recria o banco local e **apaga os dados locais** |
| `npm run db:types` | Atualiza os tipos TypeScript depois de uma migração |

Os testes E2E criam contas e convites no banco local. Rode `npm run db:reset` depois deles para voltar a um banco vazio.

## Login com Google

Use uma conta Google pessoal.

1. No [Google Cloud](https://console.cloud.google.com/), crie um projeto. Não é preciso ativar faturamento; se o console exigir, pare e reavalie a decisão 0002.
2. Em **Google Auth Platform**, preencha a marca, escolha o público **Externo** e mantenha só os escopos `openid`, e-mail e perfil.
3. Em **Clients**, crie um cliente do tipo **Web application**:
   - Origens JavaScript: `http://localhost:5173` e, depois do deploy, o endereço do site.
   - URIs de redirecionamento: `http://127.0.0.1:54321/auth/v1/callback` e `https://<projeto>.supabase.co/auth/v1/callback`.
4. **Local:** crie `supabase/.env` (ignorado pelo Git) com `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` e `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET`. Depois, reinicie o Supabase local (`npx supabase stop` e `npm run db:start`); o provedor já está ativo em `supabase/config.jsonc`.
5. **Produção:** cole os mesmos valores no painel do Supabase, em Authentication, provedor Google.

O segredo do cliente nunca vai para o frontend, para o Git nem para conversas.

## Produção: Supabase

1. Crie um projeto gratuito com conta pessoal.
2. Desative o provedor **Email** em Authentication: em produção, só o Google entra. (Mesmo ativo, uma conta sem convite não acessa dados.)
3. Em URL Configuration, defina o endereço do site e inclua-o nas URLs de redirecionamento.
4. Aplique as migrações com `npx supabase link` e `npx supabase db push --remote` (sem `--remote`, o CLI usa o banco local). Confira antes com `--dry-run`.

## Produção: Cloudflare Pages

Site: <https://lore-192.pages.dev>. Cada push na `main` publica uma nova versão, sem esperar o CI.

1. Em Workers & Pages, crie um projeto do tipo **Pages** (não Worker) ligado ao repositório `LCavarcan/Lore`.
2. Branch `main`, comando `npm run build`, pasta `dist`.
3. Variáveis: `NODE_VERSION=24`, `VITE_SUPABASE_URL=https://<projeto>.supabase.co` e `VITE_SUPABASE_PUBLISHABLE_KEY` com a chave **publicável**. O build falha se receber uma chave secreta.
4. Cadastre o endereço do site no Supabase, em URL Configuration: Site URL `https://lore-192.pages.dev` e Redirect URL `https://lore-192.pages.dev/**`.

Migrações não são publicadas pelo push: aplique-as antes, como descrito acima.

Para usar o banco online com `npm run dev`, crie `.env.development.local` com as mesmas duas variáveis `VITE_`. Deixe o `.env.local` apontando para o Supabase local, porque os testes E2E dependem dele.

## Primeiro admin

No SQL Editor do painel, uma única vez:

```sql
select private.create_first_admin_invitation();
```

O resultado é um código válido por 24 horas. Abra `https://<site>/convite#<código>`, entre com o Google e crie seu perfil. A função se recusa a rodar se já existir um admin.

Para suspender ou reativar alguém, enquanto não há tela para isso:

```sql
update public.members set status = 'suspended' -- ou 'active'
where user_id = (select user_id from public.profiles where username = 'fulano');
```
