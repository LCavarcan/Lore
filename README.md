# LORE

Rede social privada, por convite, para registrar, avaliar e compartilhar livros, filmes e séries.

**Estado atual:** Fase 1 (Fundação) em andamento. Convites, perfis e políticas de acesso funcionam no ambiente local. Faltam o login Google real, o deploy e o backup.

## Começar

```sh
npm ci
npm run db:start           # exige Docker
node scripts/env-local.mjs
npm run dev
```

Detalhes, login Google e produção: [configuração](docs/configuracao.md).

## Documentação

- [Arquitetura](docs/arquitetura.md)
- [Modelo de dados](docs/modelo-de-dados.md)
- [Identidade visual](docs/identidade-visual.md)
- [Hospedagem, custos e limites](docs/hospedagem-e-custos.md)
- [Configuração](docs/configuracao.md)
- [Roadmap](docs/roadmap.md)
- [Decisões](docs/decisoes/)
- [Progresso](docs/progresso.md)
