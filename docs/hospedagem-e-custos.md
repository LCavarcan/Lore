# Hospedagem, custos e limites

Condições consultadas em 29/12/2026. Planos gratuitos mudam: reconferir antes de cada fase que dependa deles.

## Hospedagem

- **Cloudflare Pages:** frontend no subdomínio gratuito `pages.dev`, com HTTPS e CSP restritiva.
- **Supabase Free:** um projeto de produção. Desenvolvimento e testes usam o Supabase local via CLI, que requer Docker (já instalado nesta máquina). Docker não entra em produção.
- **GitHub Actions:** validação, migrações e backup. O backup é criptografado antes de sair do banco, porque contém dados privados.

## Custos e limites

- **Supabase:** 500 MB de banco, 5 GB de tráfego, 1 GB de arquivos, 50 mil usuários/mês, 500 mil chamadas de função, 2 projetos ativos.
- **Supabase pausa após cerca de 7 dias com pouca atividade.** Dá para restaurar pelo painel; o backup semanal também deve gerar atividade, mas isso não é garantia.
- **Supabase Free não inclui backup automático.** O nosso começa antes do primeiro amigo entrar, com restauração testada.
- **Cloudflare Pages:** 500 builds/mês e 20 mil arquivos por site.
- **Login Google:** não encontrei cobrança nem exigência de conta de faturamento na documentação consultada; confirmaremos ao criar o projeto no Google Cloud, sem ativar faturamento.
- **TMDB:** cerca de 40 requisições/s; gratuito só para uso não comercial. **Google Books:** cota a conferir no seu console.
- **Primeiro limite provável:** os 500 MB. Por isso, elenco limitado aos nomes principais e nada de importação em massa.

As fontes estão em [arquitetura.md](arquitetura.md#fontes).
