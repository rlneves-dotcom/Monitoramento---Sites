# SPRINT-080 — Indicador do filtro de leitura na caixa de avisos

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-087.  
**Handoff:** HANDOFF-PROD-087, após OK HANDOFF-PROD-086 / SPRINT-079.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `173-sprint-080-indicador-filtro-leitura.md`.

## Objetivo

Reforçar visualmente qual filtro de leitura está ativo na caixa de avisos entre Todos, Não lidos e Lidos.

## Critérios de aceitação propostos

1. Em cada um dos três filtros, a opção ativa fica visualmente distinta e identificável por tecnologia assistiva.
2. Ao alternar, a indicação acompanha imediatamente a seleção e permanece com lista vazia.
3. Filtragem (S075) e contagem local (S079) intactas; sem rede/probes; autenticado/`noindex`; SEO **SEM AÇÃO**.

## Fora de escopo

Alterar persistência S075, filtro de site S076–S077, contagem S079; CreateAgent; deploy; gasto; migration.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — a página já resolve `filter: AlertReadFilter` (`all` | `unread` | `read`) e renderiza os três `Link`s. Indicador = marcar o link correspondente (ex. `aria-current="page"` + peso tipográfico). Invasividade **baixa**.

### Inventário preliminar

| Peça | Estado | Nota |
|---|---|---|
| Estado | `filter` na RSC | Já derivado da URL / S075 |
| Links | Todos · Não lidos · Lidos | `buildAvisosHref` + `siteId` |
| Contagem | S079 | Abaixo dos links; não alterar |
| Persistência | S075 | Restore atualiza URL → indicador segue |

### Lacunas a fechar no GO

1. **Técnica a11y:** `aria-current="page"` (ou `true`) no link ativo — recomendado.
2. **Visual sem só cor:** `font-weight` / `<strong>` / classe; não depender só de cor.
3. **Texto auxiliar opcional:** status “Filtro: Não lidos” vs. só o link destacado — decidir no GO.
4. **Lista vazia:** indicador permanece (já no critério).
5. **Não alterar** S075–S079 / query.

### Estimativa técnica

Ajuste JSX nos três links (+ teste de helper de rótulo se houver status textual); sem migration.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: atalho local para o site a partir do aviso (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-087. Execução só após **ACORDADA + GO**.
