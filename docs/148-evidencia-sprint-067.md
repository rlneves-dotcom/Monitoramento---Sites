# Evidência SPRINT-067 — Indicador local de avisos silenciados na lista

**Versão aceita:** branch `cursor/sprint-067-revisao-c931` @ `c5c2f0b`  
**SHA completo:** `c5c2f0b4a0f321bf7b864f9abffb08791678c0eb`  
**Handoff:** HANDOFF-PROD-074 — **OK**

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/alerts.ts` | `siteMuteListBadge`, `collectMutedSiteIds`, `listMutedSiteIdsForUser` |
| `src/components/SiteAlertMutePanel.tsx` | `SiteAlertMutedBadge` (somente leitura) |
| `src/app/org/[orgId]/sites/page.tsx` | Carrega mutes em lote; selo nos cards ativos/inativos |
| `src/app/globals.css` | `.site-alert-muted-seal` (texto + contraste; não só cor) |
| `tests/alert-site-mute.test.ts` | Microcopy do selo + interseção do helper |

## Verificações (versão `c5c2f0b`)

- `npx vitest run tests/alert-site-mute.test.ts` — OK (**3**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp

## Parecer QA — APROVADO @ `c5c2f0b`

Cards com e sem silenciamento; ativos e inativos; selo reflete `AlertSiteMute` persistido; sem controles mute/unmute na lista; regressão da listagem e do fluxo S052 intacta; helper de interseção coberto.

## Parecer SegInfo — APROVADO @ `c5c2f0b`

`/sites` autenticado/`noindex`; `requireMembership` + mute só do usuário autenticado; IDs limitados aos sites da org exibidos; sem rede/probes/novos endpoints/migration.

## UX/UI

Selo com texto **Avisos silenciados**, fundo/borda com contraste; `role="status"` + `aria-label`; identificação independente da cor.

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `c5c2f0b` (`c5c2f0b4a0f321bf7b864f9abffb08791678c0eb`) da evidência 148 (HANDOFF-PROD-074). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código inalterado (`git diff c5c2f0b HEAD -- src tests` vazio). Sem divergência.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: ordenação alfabética por nome (elegível, **sem GO**).
