# Pulse Financeiro

Sistema financeiro web completo em Next.js com upload de planilhas (`.csv`, `.xlsx`, `.xls`), dashboard interativo, filtros avancados, tabela detalhada e exportacao de dados filtrados.

## Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- Recharts
- PapaParse + XLSX
- Deploy ready para Vercel

## Funcionalidades

- Upload de planilhas CSV e Excel
- Mapeamento flexivel de colunas (aceita variacoes de nome)
- Indicadores principais:
	- Receita total
	- Despesa total
	- Lucro / Prejuizo
	- Saldo acumulado
	- Quantidade de lancamentos
	- Media mensal de receitas
	- Media mensal de despesas
- Graficos interativos:
	- Barras: receitas e despesas por mes
	- Linha: evolucao do saldo acumulado
	- Pizza: distribuicao por categoria (receitas e despesas)
	- Comparativo: receitas vs despesas por periodo
- Filtros em tempo real:
	- Periodo (data inicial/final)
	- Mes/ano
	- Categoria
	- Tipo
	- Conta
	- Forma de pagamento
- Tabela detalhada:
	- Busca por descricao
	- Ordenacao por data, valor e categoria
	- Paginacao
	- Exportacao filtrada para CSV e Excel
- Persistencia local da ultima base carregada (localStorage)
- Tema claro/escuro
- Insights automaticos:
	- Variacao de despesas vs mes anterior
	- Categoria com maior peso nos gastos

## Estrutura de colunas esperada

O parser tenta identificar automaticamente nomes semelhantes para colunas como:

- Data
- Tipo (Receita/Despesa)
- Categoria
- Descricao
- Valor
- Conta
- Forma de pagamento

Mesmo com pequenas variacoes (por exemplo `descrição`, `historico`, `vlr`, `pagamento`), o sistema tenta mapear os campos.

## Como rodar localmente

```bash
npm install
npm run dev
```

Aplicacao em:

```text
http://localhost:3000
```

## Validacoes de qualidade

```bash
npm run lint
npm run build
```

## Deploy na Vercel

1. Suba o repositorio no GitHub.
2. Importe o projeto na Vercel.
3. Framework detectado automaticamente: Next.js.
4. Build command: `npm run build`.
5. Output configurado automaticamente pelo Next.js.

Nao ha necessidade de variaveis de ambiente para o MVP atual (sem backend).

## Observacoes

- O projeto inclui dados mock para testes imediatos.
- Ao subir uma nova planilha, os dados anteriores sao substituidos.
- A base mais recente fica salva localmente no navegador.
