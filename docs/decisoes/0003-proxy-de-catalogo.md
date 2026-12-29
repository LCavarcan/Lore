# 0003: Proxy de catálogo em Edge Function

**Status:** aceita em 29/12/2026

## Contexto

As chaves das APIs não podem ir ao navegador, e só um serviço confiável pode gravar no catálogo global.

## Decisão

Uma única Supabase Edge Function, `catalog`, consulta as fontes e grava. O Cloudflare serve só arquivos estáticos.

## Consequências

- A chave administrativa do banco não sai do Supabase.
- O limite de requisições por usuário será controlado no Postgres.
- O consumo entra na cota de 500 mil chamadas por mês.

## Alternativas descartadas

Cloudflare Worker (exigiria guardar a chave administrativa fora do Supabase e operar mais um componente).
