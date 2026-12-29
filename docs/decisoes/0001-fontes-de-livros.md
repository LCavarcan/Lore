# 0001: Fontes de livros

**Status:** aceita em 29/12/2026

## Contexto

O produto precisa guardar metadados de livros. Os termos das APIs do Google proíbem criar bancos de dados ou cópias permanentes do conteúdo e manter cache além do cabeçalho.

## Decisão

Open Library é a fonte gravada. Google Books só amplia a busca, ao vivo. Se a obra não existir, qualquer membro pode criá-la, e ela fica salva para todos.

## Consequências

- Edições brasileiras podem faltar no Open Library; mediremos com uma amostra antes da Fase 2.
- O formulário manual não copia dados do Google, só o ISBN.
- Livros criados por membros exigem aviso de duplicata e mesclagem pelo admin.

## Alternativas descartadas

Gravar dados do Google Books (viola os termos); usar só o Open Library, sem criação manual (deixaria livros de fora).
