# SPRINT-029 — Histórico de recuperação

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-036).  
**Handoff:** HANDOFF-PROD-036  
**Referência:** GO + aceite GPT 2026-12-06 / HANDOFF-PROD-035 OK  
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

**ACORDADA + GO** e **aceite explícito de produto** (GPT) para o commit `231fc0e`. HANDOFF-PROD-036 → **OK**. Sucessor condicional: consumo e franquias (fila).
