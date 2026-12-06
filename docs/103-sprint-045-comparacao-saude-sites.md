# SPRINT-045 — Comparação de saúde entre sites da organização

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-052.  
**Handoff:** HANDOFF-PROD-052, após OK HANDOFF-PROD-051 / SPRINT-044.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `103-sprint-045-comparacao-saude-sites.md`.

## Objetivo

Permitir a comparação local dos resumos de saúde já disponíveis para os sites da organização ativa, sem chamadas de rede.

## Critérios de aceitação propostos

1. Exibir somente sites da organização ativa; atualizar ao trocar de org.
2. Apresentar resumos existentes lado a lado, preservando o significado dos indicadores de origem.
3. Sinalizar resumos indisponíveis sem tratá-los como boa/má saúde; tratar o caso de menos de dois sites comparáveis.
4. Usar apenas dados locais já gravados (sem verificação sob demanda / rede).
5. QA e SegInfo na mesma versão após GO; SEO estratégico **SEM AÇÃO**.

## Fora de escopo

Rede, probes sob demanda, CreateAgent, deploy, gasto, ranking/score composto novo sem GO.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre bases já locais:

| Base | Conteúdo |
|---|---|
| Resumo por site | `getSiteHealthSummary` / `getOrgHealthSummaries` (membership + org) |
| Linha comparável | `buildSiteHealthHomeRow` / `SiteHealthHomeRow` (classificação, atualidade, incidente, divergência, fontes) |
| UI atual | Lista de sites já mostra `SiteHealthHomeSummary` por card — **não** é vista lado a lado unificada |
| Microcopy anti-enviesamento | `gapNotStatus` — lacuna ≠ saudável/indisponível |

### Indicadores comparáveis (já existentes)

- Classificação da última observação (`classificationCode` / label)
- Atualidade (`RECENT` / `STALE` / `MISSING`)
- Incidente aberto (sim/não + status)
- Divergências (incidente vs. observação; conflito entre fontes)
- Sinais por fonte (`LOCAL` / `SYNTHETIC`)

### Escopo sugerido no GO

- Painel org-level (ex. `/org/[orgId]/sites` ou seção dedicada) montando N colunas/linhas a partir de `getOrgHealthSummaries` + `buildOrgHealthHomeRows`.
- Empty: `< 2` sites na org → mensagem explícita (não inventar comparação).
- Resumo falho/ineligible: célula “indisponível” (mesmo espírito de S044), sem classificar saúde.
- Sem migration; sem rede.

### Lacunas a fechar no GO

1. **Superfície:** enriquecer a lista de sites vs. painel/tabela de comparação dedicada.
2. **Seleção:** todos os sites da org vs. escolha de 2+ pelo usuário.
3. **Inativos:** incluir sites `active=false` ou só ativos.
4. **Limite de colunas** (muitos sites) e ordenação (nome / pior classificação / atualidade).

### Estimativa técnica

Invasividade **baixa**: reuso de `health-home-summary` + UI de comparação; sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: exportação CSV da linha do tempo (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-052. Execução só após **ACORDADA + GO**.
