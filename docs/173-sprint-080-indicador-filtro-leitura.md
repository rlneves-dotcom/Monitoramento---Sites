# SPRINT-080 — Indicador do filtro de leitura na caixa de avisos

**Estado:** AGUARDANDO_GPT (stamp técnico; QA/SegInfo APROVADOS). HANDOFF-PROD-087.  
**Handoff:** HANDOFF-PROD-087, após OK HANDOFF-PROD-086 / SPRINT-079.  
**Referência:** evidência `174-evidencia-sprint-080.md`.

## Objetivo

Reforçar visualmente qual filtro de leitura está ativo na caixa de avisos entre Todos, Não lidos e Lidos.

## Escopo entregue (GO)

1. Fonte: estado local `filter` (`all` | `unread` | `read`).
2. Link ativo: único com `aria-current="true"` + `font-weight: 700` (sem depender de cor).
3. Acompanha troca de filtro; permanece com lista vazia; destinos/teclado/foco preservados.
4. S075–S079 intactos; autenticado/`noindex`; sem migration/rede.

## Stamp técnico (entrega)

- Branch: `cursor/sprint-080-revisao-c931`
- Short: `e4ccacb`
- Full: `e4ccacbec56076567338a4ffe7db1024bb0dec9a`

## Fila ao entregar

- Candidatas: **3** (no limiar ≤3)
- **Marco Renato:** repor ≥1 candidata para restabelecer mínimo de 4 **antes da próxima promoção** da fila. O marco **não bloqueia** esta implementação.
- Sucessor condicional: atalho local para o site a partir do aviso (backlog #1, sem GO)
