# Evidência SPRINT-040 — Inventário de conectores locais

**Versão verificada:** branch `cursor/sprint-040-revisao-c931` @ `1c203cf`  
**Handoff:** HANDOFF-PROD-047  

## Artefatos

| Arquivo | Papel |
|---|---|
| `src/lib/local-connector-inventory.ts` | Catálogo 8 itens; estados; authz admin |
| `src/components/LocalConnectorInventoryPanel.tsx` | UI nome + estado |
| `src/app/org/[orgId]/sites/[siteId]/page.tsx` | Superfície (só admin); noindex |
| `tests/local-connector-inventory.test.ts` | Ordem; CONFIGURADO/PRESENTE/AUSENTE |

## Mapeamento item → fonte local

| Item | CONFIGURADO | PRESENTE |
|---|---|---|
| probe | `isLocalProbeSite` (127.0.0.1) | observação LOCAL ou qualquer observação |
| keyword | `SiteKeywordExpectation` | fixture ou resultado sem expectation |
| commerce | jornada sintética | step result sem jornada |
| deploy | deploy ativo | deploy removido/purged |
| logs | batch ativo | batch removido |
| evidence | evidência ativa | evidência soft-removed |
| alerts | `InternalAlert` do site | — |
| maintenance | janela não cancelada | só canceladas |

## Verificações (mesma versão `1c203cf`)

- `npx vitest run tests/local-connector-inventory.test.ts` — OK (**5**)
- `npx tsc --noEmit` — OK

## Parecer QA (conclusivo) — SHA `1c203cf`

| Item | Resultado |
|---|---|
| 8 itens na ordem do catálogo | OK |
| CONFIGURADO prioriza sobre PRESENTE | OK |
| PRESENTE (parcial/desativado: fixtures, deploy inativo, manutenção cancelada) | OK |
| AUSENTE sem sinais | OK |
| Painel só nome + estado (sem segredos/conteúdo) | OK — chaves `id`/`name`/`state` |
| Fontes apenas locais (sem rede) | OK — queries Prisma / flags locais |

**Veredito QA:** APROVADO na versão `1c203cf`. Sem falhas bloqueantes.

## Parecer SegInfo (conclusivo) — SHA `1c203cf`

| Item | Resultado |
|---|---|
| Authz admin (`owner`) no servidor | OK — `requireOrgAdministrator` |
| Painel só se admin na página | OK — `isOrgAdministrator` gate |
| Isolamento org/site | OK — `siteId` + `organizationId` nas queries |
| noindex | OK — `robots: { index: false, follow: false }` na página do site |

**Veredito SegInfo:** APROVADO na versão `1c203cf`. Sem falhas bloqueantes.

## Pareceres agregados

| Especialista | Declaração |
|---|---|
| Full-stack | ENTREGUE |
| Infra | SEM AÇÃO |
| QA | APROVADO — `1c203cf` |
| SegInfo | APROVADO — `1c203cf` |
| UX/UI | ENTREGUE |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — autenticado / noindex |

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor: registro de decisões humanas do piloto (rascunho elegível, sem GO).

## Aceite

QA e SegInfo aprovam a mesma versão `1c203cf`. Produto pode emitir **aceite explícito**. **OK** só após esse aceite.
