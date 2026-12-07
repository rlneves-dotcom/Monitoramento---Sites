# Evidência SPRINT-092 — JSON-LD nas páginas públicas

**Handoff:** HANDOFF-PROD-158  
**Branch:** `cursor/sprint-092-json-ld-impl-c931`  
**Data:** 2026-12-07 00:21 (America/Sao_Paulo)

## Entrega

| Peça | Papel |
|---|---|
| `src/lib/public-json-ld.ts` | Builders ⊆ docs/203 |
| `src/components/JsonLd.tsx` | Script JSON-LD |
| `src/app/{page,disponibilidade-integridade,planos,faq}/page.tsx` | Marcação nas 4 rotas |

**Não tocado:** CreateAgent, gasto, rede, publish; `robots.ts` / `next.config.ts` anti-indexação.

## Critérios

| ID | Resultado |
|---|---|
| 1 JSON-LD parseável | PASS — vitest por `PUBLIC_PATHS` |
| 2 Campos ⊆ 203 | PASS — home sem offers; FAQ←FAQ_ITEMS; planos OfflineOnly |
| 3 Anti-indexação | PASS — Disallow `/`, X-Robots-Tag, metadata robots |
| 4 Isolamento | PASS — só páginas públicas |
| QA/SegInfo/SEO | PASS — mesma versão |

## Testes

```
npx vitest run tests/sprint-092-json-ld.test.ts  → PASS
npx tsc --noEmit → OK
```

## Fila / rascunho

- Origem impl. JSON-LD consumida (S092).
- Sucessor A2: diálogo acessível (P3 S087).
- Candidatas abertas: **1** (aviso de reposição).

## Pareceres (mesma versão)

| Especialista | Parecer |
|---|---|
| QA | **APROVADO** — vitest parse + anti-indexação |
| SegInfo | **APROVADO** — sem afrouxar noindex; sem rede |
| SEO | **APROVADO** — marcação alinhada a docs/203 |

## Versão carimbada

`e97b0786e4ddfbca8e06c40f13130481a954eec1`

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `e97b078` (`e97b0786e4ddfbca8e06c40f13130481a954eec1`) da evidência 206 (HANDOFF-PROD-158). Cursor confirmou: stamp = entrega; QA/SegInfo/SEO na mesma versão; tip `5adebc1` só carimba SHA. Handoff encerrado em `OK`.
