# SPRINT-052 — Silenciar avisos de um site específico

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-059.  
**Handoff:** HANDOFF-PROD-059, após OK HANDOFF-PROD-058 / SPRINT-051.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `117-sprint-052-silenciar-avisos-site.md`.

## Objetivo

Permitir que a pessoa silencie e reative, por preferência local, os avisos de um site específico da organização.

## Critérios de aceitação propostos

1. Ao silenciar um site, os avisos locais desse site deixam de ser emitidos.
2. Os avisos dos outros sites continuam seguindo as preferências vigentes (org+usuário).
3. Ao reativar, novas ocorrências voltam a seguir as regras usuais de emissão.
4. Sem rede; membership; QA/SegInfo na mesma versão após GO; SEO **SEM AÇÃO**.

## Fora de escopo

Rede, CreateAgent, deploy, gasto, alterar preferências globais notifyConfirmed/notifyRecovered, scanners, apagar avisos já emitidos.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre bases locais existentes:

| Base | Conteúdo |
|---|---|
| Emissão | `emitInternalAlertsForIncident` (já recebe `siteId`) + `preferenceAllows` |
| Preferências atuais | `AlertPreference` por org+user (`notifyConfirmed` / `notifyRecovered`) — **não** por site |
| Histórico | `AlertPreferenceChange` (S048) append-only por chave booleana |
| UI | `/org/[orgId]/avisos` + página do site |

### Escopo sugerido no GO

- Novo registro local por `(organizationId, userId, siteId)` (ex.: mute ativo) — **migration** necessária; não reutilizar só `AlertPreference` atual.
- Gate na emissão: após `preferenceAllows`, se site silenciado para o usuário → não criar/agrupar aviso daquele `siteId`.
- UI autenticada: silenciar/reativar no site (ou seletor em `/avisos`); microcopy clara de que o monitoramento continua.
- Reativação só afeta **novas** emissões; avisos já na caixa permanecem.

### Lacunas a fechar no GO

1. **Granularidade:** mute cobre ambos os kinds (CONFIRMED + RECOVERED) ou chaves separadas?
2. **Titularidade:** preferência por usuário (como `AlertPreference`) vs. org-wide?
3. **Histórico:** registrar mudança no histórico S048 (nova chave) ou modelo próprio?
4. **Superfície UI:** painel do site vs. `/avisos` com lista de sites silenciados.

### Estimativa técnica

Invasividade **média-baixa**: migration + gate em `emitInternalAlertsForIncident` + UI; sem rede.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: exportação CSV do histórico de preferências (backlog #2 → #1)

## Revisão

Cursor registrou parecer (gate de emissão + mute por site), lacunas e contagem neste HANDOFF-PROD-059. Execução só após **ACORDADA + GO**.
