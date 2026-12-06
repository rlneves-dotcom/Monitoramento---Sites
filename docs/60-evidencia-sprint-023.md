# Evidência SPRINT-023 — Evidências para diagnóstico de funcionamento

**Versão:** branch `cursor/sprint-023-revisao-c931` @ `d3cbee9` (HANDOFF-PROD-030)  
**Data:** 2026-12-06 11:36 (America/Sao_Paulo); aceite produto 11:39 (America/Sao_Paulo)

## Entrega

| Peça | Descrição |
|---|---|
| Schema + migration | `IncidentEvidence` ligado a `SiteIncident` |
| `src/lib/incident-evidence.ts` | Limites 2000/20; soft-remove; rejeição URL/segredo |
| Actions + `IncidentEvidencePanel` | Add/remove na timeline do site; rótulos evidência/hipótese |
| Política | Retenção = ciclo de vida do incidente pai (cascade site) |
| Permissão | `requireMembership` (mesmo gate das observações/incidentes) |

## Critérios (GO)

| Critério | Status |
|---|---|
| Tipos MANUAL_OBSERVATION + VERSION_REF; hipótese marcada | OK |
| ≤ 2000 chars; ≤ 20 ativas/incidente (transação) | OK |
| Soft-remove com autor/horário; oculta da timeline | OK |
| Isolamento org/site/incidente | OK |
| Rejeita URL/credencial/segredo; sem persistir rejeitados | OK |
| Evidência ≠ diagnóstico; sem IA paga | OK |
| SEO | SEM AÇÃO — autenticado |

## Confirmações pedidas no GO

| Item | Resultado |
|---|---|
| Retenção do incidente | **Definida implicitamente:** sem purge temporal; evidências seguem o pai (cascade no site). Sem política nova inventada. |
| Permissão de edição | **Mapeada:** `requireMembership` — mesmo gate de gravação de observações que abrem/atualizam incidentes. |

## Testes

- vitest → **126 passed** (4 novos)
- `tsc --noEmit` → OK
- migration `20261206180000_sprint_023_incident_evidence` aplicada

## Pareceres (mesma versão)

| Especialista | Veredito |
|---|---|
| Full-stack | **APROVADO** |
| QA | **APROVADO** — tipos, limites, rejeição |
| SegInfo | **APROVADO** — minimização; auditoria soft-remove |
| UX/UI | **APROVADO** — procedência/hipótese/limitações |
| Infra / SEO | SEM AÇÃO |
| Produto (GPT) | **APROVADO** — aceite explícito HANDOFF-PROD-030 (evidência 60) |

## Restrições

CreateAgent/deploy/gasto/rede/IA paga/credenciais fora. Wake 60 min. Handoff **OK**. `proxima-sprint-feature.md` (contexto de versão e deploy) preservado.
