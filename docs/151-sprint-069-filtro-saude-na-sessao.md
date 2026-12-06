# SPRINT-069 — Persistência do filtro de saúde na sessão

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-076.  
**Handoff:** HANDOFF-PROD-076, após OK HANDOFF-PROD-075 / SPRINT-068.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `151-sprint-069-filtro-saude-na-sessao.md`.

## Objetivo

Lembrar o último filtro de saúde escolhido na lista de sites ao recarregar ou revisitar a lista na mesma sessão da aba.

## Critérios de aceitação propostos

1. Uma escolha válida é restaurada ao voltar à lista na mesma sessão da aba, inclusive após recarregar a página.
2. Selecionar a opção padrão (**Todos**) substitui a escolha anterior. Em sessão sem preferência, valor inválido ou armazenamento indisponível, a lista usa o filtro padrão e continua operável.
3. Preferência só em `sessionStorage` do navegador; somente a seleção do filtro de saúde; sem rede, probes ou mudanças no servidor.
4. Autenticado; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Persistir atualidade, busca ou ordenação (já na fila); `localStorage`; rede; CreateAgent; deploy; gasto; migration.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — `SitesHealthFilter` já mantém `filter` em `useState(SITE_HEALTH_FILTER.ALL)`. Componente é `"use client"`. Basta ler/gravar `sessionStorage` com validação contra `SITE_HEALTH_FILTER_OPTIONS` e fallback seguro. Invasividade **baixa**.

### Inventário preliminar

| Peça | Estado | Nota |
|---|---|---|
| Estado atual | `useState(ALL)` | Sem persistência |
| Opções válidas | `SITE_HEALTH_FILTER_OPTIONS` | Para validar valor salvo |
| Cliente | `"use client"` | `sessionStorage` só no browser |
| Demais controles | freshness / busca / sort | Fora deste sprint |

### Lacunas a fechar no GO

1. **Chave:** nome estável (ex. `sites.healthFilter`) e se é **por organização** (`…:${orgId}`) ou global na aba.
2. **Gravação:** persistir também `ALL` vs. remover a chave ao escolher Todos.
3. **Init SSR-safe:** valor inicial `ALL` + `useEffect` de restauração (evitar mismatch) vs. lazy init com guard `typeof window`.
4. **Falhas:** try/catch em get/set; storage indisponível → padrão, UI operável.
5. **Invalidação:** valor fora de `SITE_HEALTH_FILTER_OPTIONS` → ignorar e usar `ALL` (opcional limpar chave).
6. **Escopo:** só filtro de saúde (confirmado pela proposta).

### Estimativa técnica

Helpers `read/write` + init no `SitesHealthFilter` + testes do parse/validação; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: atalho local para avisos do site (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-076. Execução só após **ACORDADA + GO**.
