# Identidade visual

Direção aprovada em 29/12/2026: **Mistura**, que une a estante do mês à dramaticidade de cartaz de cinema. Referência visual: [canvas privado, coluna C](https://claude.ai/artifact/BNDPcNgLyNNycEpErQuTuq).

## Princípios

- **As obras dão a cor.** Capas e posters são o elemento mais colorido; a interface usa campos lisos, sem gradientes.
- **A estante é a assinatura.** Lombada é livro, cartaz é filme, pilha é temporada, com um bloco por episódio. Pode reaparecer no perfil e na retrospectiva.
- **Linhas em vez de cards.** O feed é separado por divisórias; painel preenchido só para "Continue de onde parou".

## Cores

| Papel | Escuro | Claro |
|---|---|---|
| Fundo | `#2b0d18` | `#ffffff` |
| Texto | `#fdeaee` | `#2b0d18` |
| Texto secundário | `#d9b0bb` | `#6f3646` |
| Destaque (links, estrelas, ação principal) | `#ffc6d3` | `#2438c9` |
| Texto sobre destaque | `#2b0d18` | `#ffffff` |
| Campo da estante | `#2b0d18` | `#ffc6d3` |
| Prateleira | `#ffc6d3` | `#2b0d18` |
| Linha divisória | `#5e3040` | `#eba9b8` |
| Painel "Continue" | `#2438c9` | `#2438c9` |

Contraste calculado (mínimo exigido para texto comum: 4,5):

- **Escuro:** texto 15,5, secundário 9,3, destaque 12,2.
- **Claro:** texto 17,9, secundário 9,2, destaque 8,5; destaque sobre o campo rosa 5,7.

A faixa de review em destaque usa cores próprias. No estudo elas combinam com a arte de Metrópolis; no produto será preciso definir um conjunto fixo de cores com contraste garantido.

## Tipografia

- **Big Shoulders Display, 800 e 900:** títulos de obras, números grandes e o nome LORE.
- **Young Serif, 400:** títulos de seções, a voz do LORE.
- **Figtree, 400 a 700:** textos, botões e navegação. Corpo de 16 a 17 px; nada abaixo de 13 px.

As fontes serão hospedadas junto com a aplicação, sem depender de servidor externo.

## Forma e navegação

- Cantos de 3 a 4 px; círculo só em avatares.
- Área de toque mínima de 44 px e foco sempre visível.
- **Celular:** barra inferior com Início, Explorar, Registrar, Biblioteca e Perfil.
- **Desktop:** navegação no topo e duas colunas abaixo da faixa de destaque.
- Tema segue o sistema até a pessoa escolher; a escolha fica salva.

## Pontos a resolver na implementação

- **Lombadas:** as fontes só fornecem a capa. O LORE desenha a lombada com título e cor de uma paleta fixa, com texto legível em cada cor.
- **Estante com poucos itens ou vazia:** precisa de um estado próprio, que convide a registrar a primeira obra.
- **Estante com muitos itens:** rolagem horizontal, acessível por teclado, com nome da obra para leitores de tela.
- **Obra sem imagem:** capa gerada com título e autor.
