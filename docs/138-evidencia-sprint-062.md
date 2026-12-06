# Evidência SPRINT-062 — Rótulos acessíveis da lista

**Versão aceita:** branch `cursor/sprint-062-revisao-c931` @ `fedc7c1`  
**SHA completo:** `fedc7c16cf9a48f54ea173e299fcca6bc7d7637d`  
**Handoff:** HANDOFF-PROD-069 — **OK**

## Inventário (antes → depois)

| Controle | Antes | Depois |
|---|---|---|
| Filtro por saúde | `fieldset`+`legend` + `role="radiogroup"` com `aria-label` igual à legend | Só `fieldset`+`legend`; radios com `<label htmlFor>`; sem `aria-label` redundante |
| Busca por nome | `<label htmlFor>` + hint solto + placeholder | Mesmo rótulo; hint com `id` + `aria-describedby` no campo |
| Limpar busca / Ver todos | Texto visível no botão | Inalterado |
| Resumo S060 (contagens) | `aria-labelledby` + `aria-label` por item | Inalterado (fora do ajuste pontual) |

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/components/SitesHealthFilter.tsx` | Remoção radiogroup/`aria-label`; `aria-describedby` na busca |
| `docs/137-sprint-062-revisao-rotulos-acessiveis.md` | Sprint |
| `docs/138-evidencia-sprint-062.md` | Esta evidência |

## Verificações (versão `fedc7c1`)

- `npx vitest run tests/sites-health-filter.test.ts` — OK (**15**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `fedc7c1`

Nomes/descrições acessíveis: legend do filtro sem duplicar `aria-label`; busca com descrição distinta via `aria-describedby`. Navegação por teclado dos radios/labels e botões preservada. Regressão de filtro e busca: helpers e microcopy inalterados (vitest 15). Empty states e clear/back intactos.

## Parecer SegInfo — APROVADO @ `fedc7c1`

Só `/sites` autenticado/`noindex`; sem rede, probes, credenciais ou scanners; markup semântico local.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `fedc7c1` (`fedc7c16cf9a48f54ea173e299fcca6bc7d7637d`) da evidência 138 (HANDOFF-PROD-069). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: exportação CSV da lista autenticada (elegível, **sem GO**).
