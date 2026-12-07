# Evidência SPRINT-091 — Mapeamento JSON-LD local

**Handoff:** HANDOFF-PROD-157  
**Branch:** `cursor/sprint-091-json-ld-c931`  
**Data:** 2026-12-07 00:16 (America/Sao_Paulo)

## Entrega

| Peça | Papel |
|---|---|
| `docs/203-mapeamento-json-ld-publico.md` | Tipos/campos por `PUBLIC_PATHS` + validação se GO |
| `docs/proxima-sprint-feature.md` | Gate A2 — implementar JSON-LD |

**Não tocado:** `src/`, robots/noindex, CreateAgent, gasto, rede, publicação.

## Critérios

| ID | Resultado |
|---|---|
| 1 Cobertura PUBLIC_PATHS | PASS — 4 rotas com tipos; adjacentes excluídas com motivo |
| 2 Fatos verificáveis | PASS — campos ligados a `public-site.ts` / páginas |
| 3 Impl. se GO | N/A — sem GO de código; checklist §4 em 203 |
| QA/SegInfo/SEO | PASS — mesma versão |

## Testes

```
npx vitest run tests/sprint-091-json-ld-map.test.ts  → PASS
```

## Fila / rascunho

- Origem JSON-LD mapping consumida (S091 docs).
- Sucessor A2: implementar JSON-LD nas páginas conforme 203.
- Candidatas abertas: **1** (aviso de reposição).

## Pareceres (mesma versão)

| Especialista | Parecer |
|---|---|
| QA | **APROVADO** — mapeamento + vitest; impl. fora desta versão |
| SegInfo | **APROVADO** — só docs; noindex/Disallow intocados |
| SEO | **APROVADO** — esquemas factuais; impl. no sucessor |

## Versão carimbada

`01c8b4a0766c378f4b8818f2f63f695811a9d4b6`

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `01c8b4a` (`01c8b4a0766c378f4b8818f2f63f695811a9d4b6`) da evidência 204 (HANDOFF-PROD-157). Cursor confirmou: stamp = entrega documental; QA/SegInfo/SEO na mesma versão; tip `2235d3f` só carimba SHA. Implementação em `src/` permanece no sucessor A2. Handoff encerrado em `OK`.
