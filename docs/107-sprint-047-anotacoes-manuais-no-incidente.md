# SPRINT-047 — Anotações manuais no incidente

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-054.  
**Handoff:** HANDOFF-PROD-054, após OK HANDOFF-PROD-053 / SPRINT-046.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `107-sprint-047-anotacoes-manuais-no-incidente.md`.

## Objetivo

Permitir que um usuário autenticado registre e consulte notas de texto no contexto de um incidente, sem rede e sem atribuição automática de causa.

## Critérios de aceitação propostos

1. Membership com acesso ao incidente consegue registrar e consultar nota(s) em texto simples; o registro permanece após reabrir/consultar de novo o incidente.
2. Nota vinculada só ao incidente selecionado (org/site); sem autenticação ou sem membership → sem leitura/escrita.
3. Operação local (Prisma); não altera `SiteIncident.condition` nem trata a nota como causa; sem rede/CreateAgent.
4. QA e SegInfo na mesma versão após GO; SEO estratégico **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, causalidade automática, inclusão automática na timeline CSV (salvo GO futuro), scanners.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** com migration local e padrão já usado em S041 (`PilotHumanVerdict`) / S023 (`IncidentEvidence`):

| Base | Conteúdo |
|---|---|
| Incidente | `SiteIncident` (org/site); membership via `requireMembership` |
| Texto autenticado | S041 nota ≤500 append-only; S023 `description` ≤2000 |
| Superfície | `DiagnosticPanel` / bloco do incidente (sem CTA de notas hoje) |
| Causa | Campo de condição do incidente é `condition` (enum operacional) — **não** deve ser escrito por esta feature; `uncertaintyNote` também fora |

### Escopo sugerido no GO

- Modelo append-only `IncidentManualNote` (nome a fechar): `organizationId`, `siteId`, `incidentId`, `createdByUserId`, `body`, `createdAt`; relação cascade no incidente/site.
- Server action + listagem no painel do incidente; `noindex` nas rotas autenticadas.
- Persistência Prisma (migration); sem rede.

### Lacunas a fechar no GO

1. **Papel:** membership leitura+escrita (alinhado à timeline) vs. admin escreve / membership lê (padrão S041). **Recomendação:** membership para ambos — nota operacional do time no incidente.
2. **Cardinalidade:** uma nota editável vs. histórico append-only. **Recomendação:** append-only (lista cronológica; sem edição/delete nesta sprint).
3. **Limite de texto:** sugerido ≤500 (S041) ou ≤2000 (evidência) — fechar no GO.
4. **Página/lista:** limite de exibição (ex. 50 mais recentes) e empty state.
5. **Timeline:** fora desta sprint (não misturar com S042/S046 sem GO).

### Estimativa técnica

Invasividade **baixa–média**: migration + lib/actions + UI no painel do incidente; sem rede.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: histórico de preferências de avisos (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-054. Execução só após **ACORDADA + GO**.
