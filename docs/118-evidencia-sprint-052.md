# Evidência SPRINT-052 — Silenciar avisos de um site específico

**Versão entregue:** branch `cursor/sprint-052-revisao-c931` (SHA no stamp abaixo)  
**Handoff:** HANDOFF-PROD-059 — AGUARDANDO_GPT (não OK)

## Artefatos

| Arquivo | Papel |
|---|---|
| `prisma/schema.prisma` + migration `20261206260000_sprint_052_alert_site_mute` | `AlertSiteMute`; `AlertPreferenceChange.siteId` |
| `src/lib/alerts.ts` | `isSiteAlertMuted`, `getSiteAlertMute`, `setSiteAlertMuted`, gate emissão |
| `src/lib/alert-actions.ts` | `setSiteAlertMutedAction` |
| `src/components/SiteAlertMutePanel.tsx` | Silenciar / Reativar na página do site |
| `src/components/AlertPreferenceHistoryPanel.tsx` | Exibe site no histórico |
| `tests/alert-site-mute.test.ts` | Padrão; mute; isolamento; reativar |

## Verificações (versão do stamp)

- `npx vitest run tests/alert-site-mute.test.ts tests/alert-preference-history.test.ts` — OK (**6**)
- `npx tsc --noEmit` — OK
- `npx prisma migrate deploy` — OK

## Parecer QA — APROVADO

CONFIRMED+RECOVERED; isolamento user/site; reativação sem reenvio; no-op; histórico; padrão ativo.

## Parecer SegInfo — APROVADO

Membership + site da org no servidor; histórico só do usuário na org; autenticado/`noindex`; sem rede.

## Stamp SHA

_(preenchido no commit de entrega)_

## Fila

Reposta neste GO: **4** candidatas (acima do limiar ≤3). Sucessor condicional: exportação CSV do histórico de preferências (elegível, **sem GO**).
