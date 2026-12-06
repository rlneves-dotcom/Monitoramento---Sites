# SPRINT-057 — Contagem de incidentes abertos no cabeçalho autenticado

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-064.  
**Handoff:** HANDOFF-PROD-064, após OK HANDOFF-PROD-063 / SPRINT-056.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `127-sprint-057-contagem-incidentes-abertos.md`.

## Objetivo

Exibir no cabeçalho autenticado a contagem de incidentes abertos da organização ativa usando dados locais já disponíveis.

## Critérios de aceitação propostos

1. Contar apenas incidentes abertos da org ativa, conforme definição de aberto já usada no produto.
2. Isolar por org (`key`); não vazar contagem de outra org.
3. Zero quando dados locais confirmarem ausência; tratar indisponível de forma explícita.
4. Sem novas chamadas de rede ou novos probes; membership; `noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, novos probes, alterar badge de avisos S044 além do necessário para coexistência.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** reutilizando o padrão S044 (`UnreadAlertsView` OK | UNAVAILABLE + badge no `AppHeader` / `OrgAppHeader`).

| Base | Conteúdo |
|---|---|
| Definição de aberto | Já usada em `getSiteHealthSummary`: `status ∈ {OPEN, CONFIRMED}` |
| Fonte local | `SiteIncident` via Prisma com `requireMembership` (count agregado por `organizationId`) |
| Indisponível | Contrato espelhando avisos: `{ status: "OK", count } \| { status: "UNAVAILABLE" }` |
| Isolamento | `key={organizationId}` já no `AppHeader` |

### Escopo sugerido no GO

- Helper `countOpenIncidents(userId, organizationId)` → view tipada.
- Badge no cabeçalho (cap visual 99+; aria; zero / positivo / indisponível).
- Sem migration; query local agregada (não reutilizar `getOrgHealthSummaries` no header — custo alto).

### Lacunas a fechar no GO

1. **Definição:** confirmar `OPEN` + `CONFIRMED` (recomendado, alinhado saúde) vs só `OPEN`.
2. **Destino do clique:** `/sites`, lista filtrada, ou sem link?
3. **Coexistência:** posição relativa ao badge de avisos não lidos (S044).
4. **Cap / microcopy:** alinhar a `99+` e textos PT.

### Estimativa técnica

Invasividade **baixa**: count Prisma + badge no header; espelha S044; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: busca por nome na lista (backlog #2 → #1)

## Revisão

Cursor registrou parecer (fonte `SiteIncident`; aberto = OPEN+CONFIRMED; contrato UNAVAILABLE), lacunas e contagem neste HANDOFF-PROD-064. Execução só após **ACORDADA + GO**.
