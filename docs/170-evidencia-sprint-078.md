# Evidência SPRINT-078 — Atalho local para preferências de avisos

**Versão aceita:** branch `cursor/sprint-078-revisao-c931` @ `d93e3cc`  
**SHA completo:** `d93e3cce1409caf0e13c3e6d7ffbeab346c90c92`  
**Handoff:** HANDOFF-PROD-085 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | microcopy + `ALERT_PREFS_SECTION_ID` + `alertPrefsSectionHref` |
| `src/components/AlertPrefsSectionHeading.tsx` | h2 com id/foco no fragmento |
| `src/app/org/[orgId]/avisos/page.tsx` | link no page-head + heading |
| `tests/alert-prefs-section-anchor.test.ts` | rótulo + fragmento |

## Verificações (versão `d93e3cc`)

- `npx vitest run tests/alert-prefs-section-anchor.test.ts` — OK (**1**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `d93e3cc`

Posição no page-head; rótulo “Preferências de avisos”; destino `#preferencias-avisos`; título focável; Tab segue na seção; auth/`noindex` intactos.

## Parecer SegInfo — APROVADO @ `d93e3cc`

Só navegação local (fragmento); sem rede/probes/migration; autenticado/`noindex` preservados.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `d93e3cc` (`d93e3cce1409caf0e13c3e6d7ffbeab346c90c92`) da evidência 170 (HANDOFF-PROD-085). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado (`git diff d93e3cc HEAD -- src tests` vazio). Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: resumo local da contagem de avisos (elegível, **sem GO**).
