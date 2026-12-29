# 0002: Login com Google

**Status:** aceita em 29/12/2026

## Contexto

A especificação pedia Microsoft Entra External ID, que exige assinatura Azure fora do trial de 30 dias.

## Decisão

Usar o provedor Google nativo do Supabase, apenas com os escopos básicos.

## Consequências

- Todos os convidados precisam de conta Google.
- A tela do Google mostra o endereço do Supabase, não "LORE".
- Somar outro provedor depois exige cuidado para não duplicar identidades.

## Alternativas descartadas

Entra External ID (assinatura Azure e mais configuração); Microsoft direto no Supabase (o registro do app ainda pede conta Azure).
