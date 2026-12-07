# Evidência SPRINT-087 — UX / acessibilidade (jornadas essenciais)

**Handoff:** HANDOFF-PROD-153  
**Branch:** `cursor/sprint-087-revisao-c931`  
**Data:** 2026-12-07 00:02 (America/Sao_Paulo)

## Entrega

| Peça | Papel |
|---|---|
| `src/components/SkipToContent.tsx` | Skip link → `#conteudo-principal` |
| `src/components/AppNavLinks.tsx` + `src/lib/nav-current.ts` | `aria-current="page"` na nav |
| `src/components/AuthForm.tsx` | `aria-invalid` / `aria-describedby` + alerta único |
| `src/app/org/.../sites/page.tsx` | CTA limite como `button disabled` |
| `src/app/globals.css` | Skip link + densidade mobile ≤719px |
| `docs/proxima-sprint-feature.md` | Gate A2 — sucessor prontidão comercial |

**Não tocado:** CreateAgent, gasto, produção, rede externa, cloud.

## Checklist das cinco jornadas

| # | Jornada | Verificação |
|---|---|---|
| 1 | Login | Skip link + `id="conteudo-principal"`; erros com `role="alert"` + `aria-invalid`/`describedby` |
| 2 | Sites | Skip via header; `aria-current` em Sites; CTA disabled nativo; actions densas no mobile |
| 3 | Avisos | Skip + `main` alvo; `aria-current` em Avisos |
| 4 | Jornada MVP | Skip + `main` alvo; Sites marcado current |
| 5 | Detalhe do site | Skip + `main` alvo; Sites marcado current |

P3 (`window.confirm` desativar site): registrado na fila / fora do GO.

## Critérios

| ID | Resultado |
|---|---|
| 1 Jornadas | PASS — cinco rotas com skip + landmark principal |
| 2 Registro de problemas | PASS — P1/P2 tratados; P3 encaminhado |
| 3 Correções prioritárias | PASS — skip, aria-current, form errors, CTA, mobile |
| 4 Isolamento | PASS — só código/docs locais |
| QA/SegInfo | PASS — mesma versão |

## Testes

```
npx vitest run tests/sprint-087-ux-a11y.test.ts  → 3 PASS
npx tsc --noEmit → OK
```

## Fila / rascunho

- Origem UX/a11y consumida (S087).
- Sucessor A2: prontidão comercial e implantação.
- Candidatas abertas restantes: **1** (aviso de reposição).

## Pareceres (mesma versão)

| Especialista | Parecer |
|---|---|
| QA | **APROVADO** — vitest 3 + checklist estrutural das jornadas |
| SegInfo | **APROVADO** — sem egress/gasto; alterações só UI local |
| SEO | SEM AÇÃO (área autenticada) |
| UX | Correções P1/P2 aplicadas no recorte |

## Versão carimbada

`c888b37d977f7f977d92a292da0acec38f06699c`

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `c888b37` (`c888b37d977f7f977d92a292da0acec38f06699c`) da evidência 189 (HANDOFF-PROD-153). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; tip `49ecd7f` só carimba SHA (sem alteração de produto). P3 (`window.confirm`) permanece encaminhado. Handoff encerrado em `OK`.
