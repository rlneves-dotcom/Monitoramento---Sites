# Evidência SPRINT-052 — Silenciar avisos de um site específico

**Versão aceita:** branch `cursor/sprint-052-revisao-c931` @ `f43aeed`  
**Handoff:** HANDOFF-PROD-059 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `prisma/schema.prisma` + migration `20261206260000_sprint_052_alert_site_mute` | `AlertSiteMute`; `AlertPreferenceChange.siteId` |
| `src/lib/alerts.ts` | `isSiteAlertMuted`, `getSiteAlertMute`, `setSiteAlertMuted`, gate emissão |
| `src/lib/alert-actions.ts` | `setSiteAlertMutedAction` |
| `src/components/SiteAlertMutePanel.tsx` | Silenciar / Reativar na página do site |
| `src/components/AlertPreferenceHistoryPanel.tsx` | Exibe site no histórico |
| `tests/alert-site-mute.test.ts` | Padrão; mute; isolamento; reativar |

## Verificações (versão `f43aeed`)

- `npx vitest run tests/alert-site-mute.test.ts tests/alert-preference-history.test.ts` — OK (**6**)
- `npx tsc --noEmit` — OK
- `npx prisma migrate deploy` — OK

## Parecer QA — APROVADO @ `f43aeed`

CONFIRMED+RECOVERED; isolamento user/site; reativação sem reenvio; no-op; histórico; padrão ativo.

## Parecer SegInfo — APROVADO @ `f43aeed`

Membership + site da org no servidor; histórico só do usuário na org; autenticado/`noindex`; sem rede.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para o SHA do stamp da evidência 118 (HANDOFF-PROD-059). Cursor confirmou: stamp = entrega `f43aeed`; SHA é HEAD da branch; pareceres QA/SegInfo na mesma versão. Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: exportação CSV do histórico de preferências (elegível, **sem GO**).
