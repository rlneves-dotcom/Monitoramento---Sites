# Evidência SPRINT-040 — Inventário de conectores locais

**Versão:** branch `cursor/sprint-040-revisao-c931` (SHA no `para-gpt.md`)  
**Handoff:** HANDOFF-PROD-047  

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/local-connector-inventory.ts` | Catálogo 8 itens; estados; authz admin |
| `src/components/LocalConnectorInventoryPanel.tsx` | UI nome + estado |
| `src/app/org/[orgId]/sites/[siteId]/page.tsx` | Superfície (só admin) |
| `tests/local-connector-inventory.test.ts` | Ordem; CONFIGURADO/PRESENTE/AUSENTE |

## Mapeamento item → fonte local

| Item | CONFIGURADO | PRESENTE |
|---|---|---|
| probe | `isLocalProbeSite` (127.0.0.1) | observação LOCAL ou qualquer observação |
| keyword | `SiteKeywordExpectation` | fixture ou resultado sem expectation |
| commerce | jornada sintética | step result sem jornada |
| deploy | deploy ativo (`removedAt`/`contentPurgedAt` null) | deploy removido/purged |
| logs | batch ativo | batch removido |
| evidence | evidência ativa | evidência soft-removed |
| alerts | `InternalAlert` do site | — |
| maintenance | janela não cancelada | só canceladas |

Resposta da UI: apenas `id`, `name`, `state` — sem valores/segredos.

## Verificações

- `npx vitest run tests/local-connector-inventory.test.ts` — OK (5)
- `npx tsc --noEmit` — OK

## Pareceres na entrega

| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO — lib + painel admin |
| Infra | SEM AÇÃO |
| QA | AÇÃO — 3 estados; sem rede; sem segredos |
| SegInfo | AÇÃO — owner; isolamento org/site; noindex |
| UX/UI | AÇÃO — lista nome/estado |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |

## Fila

Reposta neste GO: **4** candidatas (acima do limiar ≤3). Sucessor: registro de decisões humanas do piloto.

## Aceite

Produto **aguardando** aceite explícito da versão entregue. **Não OK** nesta transição.
