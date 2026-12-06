# Evidência SPRINT-073 — Persistência do modo de ordenação na sessão

**Versão técnica (stamp):** branch `cursor/sprint-073-revisao-c931` @ `701a19e`  
**SHA completo:** `701a19edc109ef0a9c0f1617a8141fb3f5b4ee9d`  
**Handoff:** HANDOFF-PROD-080 — AGUARDANDO_GPT (OK reservado ao aceite explícito de produto).

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/sites-health-filter.ts` | chave/parse/read/write `sites.listSort:{orgId}` |
| `src/components/SitesHealthFilter.tsx` | restore pós-mount; `selectListSort`; reset preserva sort |
| `tests/sites-health-filter.test.ts` | chave, HEALTH remove, isolamento org, inválido |

## Verificações (versão `701a19e`)

- `npx vitest run tests/sites-health-filter.test.ts` — OK (**34**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `701a19e`

SSR/1ª paint HEALTH; NAME persiste e restaura; HEALTH remove chave; inválido → HEALTH; isolamento por org; restore sem escrita; `resetAllFilters` preserva `listSort`.

## Parecer SegInfo — APROVADO @ `701a19e`

Só `sessionStorage`; chave = orgId + valor HEALTH/NAME; autenticado/`noindex`; try/catch; sem rede/probes/migration.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: contagem local de avisos não lidos no card (elegível, **sem GO**).
