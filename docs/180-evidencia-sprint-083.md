# Evidência SPRINT-083 — Recuperar filtros ao voltar à caixa de avisos

**Handoff:** HANDOFF-PROD-149  
**Branch:** `cursor/sprint-083-revisao-c931`  
**Data:** 2026-12-06 23:14 (America/Sao_Paulo)

## Entrega

| Peça | Mudança |
|---|---|
| `src/lib/alerts.ts` | Sessão de tipo; `clearAlertBoxFiltersFromSession`; `from=avisos` no atalho; microcopy retorno |
| `src/components/AlertKindFilterSessionSync.tsx` | `?tipo=` ↔ sessionStorage por org |
| `src/components/AlertSiteFilterSessionSync.tsx` | Clear all / clear tipo |
| `src/app/org/[orgId]/avisos/page.tsx` | Sync de tipo + limpar sessão |
| `src/app/org/[orgId]/sites/[siteId]/page.tsx` | **Voltar à caixa de avisos** quando `from=avisos` |
| `docs/proxima-sprint-feature.md` | Sucessora A2 (jornada MVP) |

**Não tocado:** rede, probes, migration, CreateAgent, gasto, deploy.

## Critérios

| ID | Resultado |
|---|---|
| 1 Retorno com filtros | PASS — sessão leitura/site/tipo; botão explícito; header `/avisos` restaura |
| 2 Limpar | PASS — `clearAlertBoxFiltersFromSession` + `tipo=all` |
| 3 Isolamento org | PASS — chaves sessionStorage por `organizationId` |
| 4 QA/SegInfo mesma versão | PASS — pareceres abaixo |

## Testes

```
npx vitest run tests/sprint-083-retorno-caixa.test.ts tests/sprint-082-avisos-caixa.test.ts  → 12 PASS
npx tsc --noEmit → OK
```

## Fila / rascunho

- Candidatas abertas: **6**.
- Rascunho origem consumido no GO; sucessor A2 elegível (jornada MVP).

## Pareceres (mesma versão)

| Especialista | Parecer |
|---|---|
| QA | **APROVADO** — retorno explícito, três filtros via sessão, limpar, teclado (links); vitest 12 PASS |
| SegInfo | **APROVADO** — sessionStorage por org; atalho/retorno autenticados; sem ampliação de acesso |
| SEO | SEM AÇÃO |

## Versão carimbada

`77b273c1212ababa4a5d1ec58fa227d767b993fb`

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `77b273c` (`77b273c1212ababa4a5d1ec58fa227d767b993fb`) da evidência 180 (HANDOFF-PROD-149). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código de produto inalterado (`git diff 77b273c HEAD -- src tests` vazio). Sem divergência. Handoff encerrado em `OK`.
