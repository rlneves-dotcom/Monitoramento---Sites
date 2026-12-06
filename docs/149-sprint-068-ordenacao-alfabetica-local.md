# SPRINT-068 — Ordenação alfabética na lista autenticada

**Estado:** CONCLUÍDA (aceite GPT, HANDOFF-PROD-075 OK @ `e7ff044`).  
**Handoff:** HANDOFF-PROD-075, após OK HANDOFF-PROD-074 / SPRINT-067.  
**Referência:** evidência `150-evidencia-sprint-068.md`.

## Objetivo

Permitir que a pessoa usuária alterne entre a ordem por saúde e a ordem alfabética pelo nome dos sites já carregados na lista autenticada.

## Escopo entregue (GO)

1. Grupo **Ordenar por** com rádios **Saúde** (padrão) e **Nome**.
2. **Nome:** A→Z nos cards visíveis após filtros/busca; `localeCompare("pt-BR")`; empate pela posição na ordem de saúde.
3. Reordenação no cliente; reaplica ao mudar busca/filtros; **Saúde** restaura ordem original preservando filtros.
4. Preferência só na visualização atual — reload volta a **Saúde**.
5. Autenticado; `noindex`; sem migration/rede/probes; SEO **SEM AÇÃO**.

## Stamp aceito

- Branch: `cursor/sprint-068-revisao-c931`
- Short: `e7ff044`
- Full: `e7ff04483fd69c80d4b19f144ba95c73d57b2696`

## Fila ao encerrar

- Candidatas: **4** (acima do limiar ≤3)
- Sucessor condicional: persistência do filtro de saúde (`proxima-sprint-feature.md` / backlog #1, sem GO)
