# Evidência SPRINT-074 — Contagem local de avisos não lidos no card

**Versão aceita:** branch `cursor/sprint-074-revisao-c931` @ `62ed421`  
**SHA completo:** `62ed42109539a05da2124379d5b0cf66937487f6`  
**Handoff:** HANDOFF-PROD-081 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | `collectUnreadCountsBySite` + `countUnreadAlertsBySiteIds` |
| `src/components/SiteUnreadAlertsBadge.tsx` | badge oculto se 0; cap 99+; aria-label |
| `src/app/org/[orgId]/sites/page.tsx` | batch na lista; cards ativos/inativos |
| `tests/site-unread-counts.test.ts` | agregação, zero omitido, cap/aria |

## Verificações (versão `62ed421`)

- `npx vitest run tests/site-unread-counts.test.ts tests/unread-alerts-header.test.ts` — OK (**5**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `62ed421`

Zero oculto; vários sites; ativos/inativos; 99+; aria-label; mute não zera; agregação só no escopo permitido.

## Parecer SegInfo — APROVADO @ `62ed421`

Membership; org+user na query; só siteIds da org; autenticado/`noindex`; sem probes/migration.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `62ed421` (`62ed42109539a05da2124379d5b0cf66937487f6`) da evidência 162 (HANDOFF-PROD-081). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado (`git diff 62ed421 HEAD -- src tests` vazio). Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: persistência do filtro unread/read da caixa (elegível, **sem GO**).
