# SPRINT-029 — Histórico de recuperação

**Estado:** ENTREGUE (aguardando aceite de produto). HANDOFF-PROD-036.  
**Handoff:** HANDOFF-PROD-036, após OK HANDOFF-PROD-035 / SPRINT-028.  
**Referência:** Roadmap fase 4; backlog #1; **ACORDADA + GO** em do-gpt.  
**Evidência:** [72-evidencia-sprint-029.md](72-evidencia-sprint-029.md)

## Objetivo

Consultar recuperações observadas por site (indisponível → disponível), com horário `recoveredAt`, sem afirmar resolução da causa.

## Critérios (GO)

1. Só `SiteIncident` `RECOVERED` com `recoveredAt`; uma entrada por incidente; desfechos SPRINT-028 fora.
2. Horário = `recoveredAt`; UP consecutivos não criam entradas; nova indisponibilidade + recuperação = nova entrada.
3. UI só no detalhe autenticado do site; authz org+site em toda requisição (inclui paginação); sem visão org; sem rota pública.
4. 20 por página; `recoveredAt` desc + desempate por id; “Carregar mais” se houver mais.
5. Título “Histórico de recuperações observadas”; vazio “Nenhuma recuperação observada para este site.”; microcopy sem comprovar resolução da causa.
6. QA/SegInfo mesma versão; SEO SEM AÇÃO; fila 6 candidatas (acima do limiar 3).

## Implementação

| Peça | Descrição |
|---|---|
| `src/lib/recovery-history.ts` | Query autenticada + ordenação/paginação |
| `RecoveryHistoryPanel` | Seção no detalhe do site + Carregar mais |

## Restrições

Wake 60 min. Sem CreateAgent. OK só após aceite explícito de produto.
