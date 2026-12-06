# SPRINT-051 — Resumo local de anotações por incidente

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-058.  
**Handoff:** HANDOFF-PROD-058, após OK HANDOFF-PROD-057 / SPRINT-050.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `115-sprint-051-resumo-local-anotacoes.md`.

## Objetivo

Exibir, na lista autenticada de sites, a contagem e uma prévia das anotações do incidente aberto, usando só dados locais.

## Critérios de aceitação propostos

1. Contagem/prévia só do incidente aberto do site exibido (`SiteHealthHomeRow.openIncident`).
2. Zero quando há incidente aberto e dados locais confirmam ausência de notas; ausência/falha de dados ≠ zero (sinalizar indisponível).
3. Sem incidente aberto → sem bloco de resumo; ao recuperar/encerrar, o resumo some.
4. Sem rede; membership da lista; QA/SegInfo na mesma versão após GO; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, edição de notas na lista, alteração do modelo S047, scanners.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre bases já locais:

| Base | Conteúdo |
|---|---|
| Incidente aberto | `getOrgHealthSummaries` / `buildSiteHealthHomeRow` → `openIncident` |
| Anotações | `IncidentManualNote` + `listIncidentManualNotes` (por incidente; membership) |
| Lista | `/org/[orgId]/sites` com `SiteHealthHomeSummary` |

### Escopo sugerido no GO

- Helper batch: dado `incidentId[]` da org, retornar `{ status: OK, count, preview } | UNAVAILABLE` por incidente (evitar N+1).
- Prévia: texto da nota **mais recente** truncado (sugerido **≤80** chars + reticências); contagem total append-only.
- UI no card do site (abaixo do resumo de saúde) só se `openIncident` e status OK/zero.
- Sem migration se só leitura agregada; sem rede.

### Lacunas a fechar no GO

1. **Limite da prévia:** 80 vs 120 caracteres (recomendado 80).
2. **Indisponível:** microcopy distinta de “0 anotações” (padrão S044).
3. **Quais status de incidente:** OPEN+CONFIRMED (como `openIncident` atual) — confirmar se RECOVERED nunca aparece (já é null).
4. **Link:** só texto vs. link para o site/diagnóstico (recomendado link no card já existente, sem CTA novo).

### Estimativa técnica

Invasividade **baixa**: agregação Prisma + trecho na lista de sites; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: silenciar avisos de um site (backlog #2 → #1)

## Revisão

Cursor registrou parecer (dados locais disponíveis), formato/limite sugeridos e contagem neste HANDOFF-PROD-058. Execução só após **ACORDADA + GO**.
