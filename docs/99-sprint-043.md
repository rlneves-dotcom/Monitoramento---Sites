# SPRINT-043 — Filtro de avisos por site na caixa autenticada

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-050.  
**Handoff:** HANDOFF-PROD-050, após OK HANDOFF-PROD-049 / SPRINT-042.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `99-sprint-043.md`.

## Objetivo

Permitir que a pessoa autenticada restrinja a lista de avisos internos da caixa a um site do seu escopo. Sem canais externos.

## Critérios de aceitação propostos

1. O seletor apresenta somente sites que a pessoa autenticada pode acessar.
2. Ao selecionar um site, a lista exibe somente avisos desse site que a pessoa já tem permissão para visualizar. Site fora do escopo não expõe avisos nem metadados.
3. Ao limpar o filtro, a caixa volta à lista padrão da pessoa autenticada.
4. Se o site selecionado não tiver avisos visíveis, estado vazio explícito.
5. QA e SegInfo na mesma versão após GO; SEO estratégico **SEM AÇÃO** (caixa autenticada / noindex).

## Fora de escopo

Canal externo (e-mail/SMS/push), CreateAgent, deploy, gasto, alteração do badge de não lidos no header (salvo se o GO explicitar).

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre a caixa atual:

| Base | Conteúdo |
|---|---|
| Modelo | `InternalAlert` já tem `siteId` + `userId` + `organizationId` |
| Lista | `listAlertsForUser` — membership; filtro read/unread; **sem filtro de site hoje** |
| UI | `/org/[orgId]/avisos` — links “Ver site” por `a.siteId`; noindex |
| Sites | `listSitesForOrg` — candidata natural ao seletor |

### Escopo sugerido no GO

- Estender `listAlertsForUser` (ou wrapper) com `siteId?: string` opcional; validar site ∈ org e membership antes de filtrar.
- Seletor na página de avisos (query param, ex. `?site=`) combinável com `filtro=unread|read`.
- Site inválido/fora do escopo: tratar como vazio ou limpar filtro — **sem** vazar existência.

### Lacunas a fechar no GO

1. **UX do seletor:** query string vs. form POST; persistência ao trocar filtro lido/não lido.
2. **Sites listados:** todos via `listSitesForOrg` vs. só ativos / só com avisos.
3. **Site fora do escopo:** empty silencioso vs. mensagem genérica (sem metadados).
4. **Badge do header:** permanece org-wide (recomendado nesta sprint) ou também filtra — fora do critério atual.

### Estimativa técnica

Invasividade baixa: parâmetro na listagem + seletor na página de avisos; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: resumo de avisos não lidos no cabeçalho (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-050. Execução só após **ACORDADA + GO**.
