# SPRINT-038 — Resumo de saúde na home autenticada

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-045.  
**Handoff:** HANDOFF-PROD-045, após OK HANDOFF-PROD-044 / SPRINT-037.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `89-sprint-038.md`.

## Objetivo

Após autenticação, exibir visão condensada do estado de saúde dos sites da organização, usando **somente** dados e classificações já persistidos localmente. Sem novos probes, sem rede externa, sem IA paga, sem correção automática.

## Critérios de aceitação propostos

1. Resumo por site com status derivado de dados já calculados (última classificação, incidente aberto, sinais correlatos já disponíveis).
2. Isolamento por organização; somente membros autenticados; noindex.
3. Sem disparar verificação sob demanda na carga da home.
4. Lacuna explícita quando não houver observações recentes (regra de atualidade a fechar no GO).
5. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; só dados locais; sem CreateAgent/gasto/rede.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre bases já entregues:

| Base | Conteúdo |
|---|---|
| `getOrgHealthSummaries` / `SiteHealthSummary` | Última observação + incidente aberto por site (`src/lib/health.ts`) |
| Lista `/org/[orgId]/sites` | Já mostra classificação por site (home de sites autenticada) |
| Alertas internos | `listAlertsForUser` (não lidos) — opcional no resumo se o GO pedir |
| Authz / noindex | `requireMembership`; `robots: { index: false }` na página de sites |

### Escopo sugerido no GO

- **Formato:** bloco/seção “Resumo de saúde” na superfície autenticada pós-login da org (provável evolução de `/org/[orgId]/sites` ou painel no topo — fechar no GO).
- **Sinais:** última classificação; indicador de observação ausente/desatualizada; incidente aberto; opcionalmente contagem de avisos não lidos — tudo leitura local.
- **Fora:** novos probes, rede, scanners, causa raiz, PRs, deploy, IA paga.

### Lacunas a fechar no GO

1. **Regra de atualidade:** janela em que a última observação conta como “recente” (ex.: N×cadência 5 min) vs. “sem observação recente”.
2. **Sinais divergentes:** como exibir quando LOCAL e SYNTHETIC (ou última vs. incidente) discordam — prioridade, dual-badge ou texto de incerteza.
3. **Superfície exata da “home”:** lista de sites vs. landing `/organizacao` vs. ambos.
4. Persistência: só leitura (sem novos modelos) vs. preferência de ordenação/filtro (se houver).

### Estimativa técnica (ordem de grandeza)

Invasividade baixa: funções puras de agregação sobre `SiteHealthSummary` + UI condensada; reuso de authz/noindex existentes.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: exportação de evidências do incidente (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-045. Execução só após **ACORDADA + GO**.
