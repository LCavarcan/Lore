# 0005: Perfil privado aprova seguidores

**Status:** aceita em 29/12/2026

## Contexto

Seguir não exige reciprocidade. Sem aprovação, a visibilidade "seguidores" não protegeria nada.

## Decisão

Em perfil privado, seguir cria um pedido pendente. Em perfil aberto, a aprovação é automática.

## Consequências

- `follows` guarda o estado do pedido.
- Só seguidores aprovados veem conteúdo restrito.

## Alternativas descartadas

Seguir livre em todos os perfis (privacidade apenas aparente).
