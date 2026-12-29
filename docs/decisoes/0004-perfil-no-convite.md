# 0004: Perfil criado no resgate do convite

**Status:** aceita em 29/12/2026

## Contexto

O login com Google autentica qualquer pessoa, mas o LORE é só para convidados.

## Decisão

Resgatar um convite válido cria membro e perfil em uma transação. Toda política RLS exige membro ativo.

## Consequências

- Quem entra sem convite existe na autenticação, mas não lê nem grava nada.
- Contas sem perfil serão limpas periodicamente.

## Alternativas descartadas

Criar o perfil no primeiro login (daria presença a não convidados); bloquear no hook de cadastro (ele não recebe o código do convite).
