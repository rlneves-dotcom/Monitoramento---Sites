# Evidência SPRINT-057 — Contagem de incidentes abertos no cabeçalho

**Versão a aceitar (stamp):** branch `cursor/sprint-057-implementacao-c931` @ `9ad4b5c`  
**SHA completo:** `9ad4b5c1d1f24020f0c562928eaf3bcff450a111`  
**Handoff:** HANDOFF-PROD-064 — entrega técnica (não OK de produto); complemento para aceite

## Artefatos (versão `9ad4b5c`)

| Arquivo | Papel |
|---|---|
| `src/lib/open-incidents-count.ts` | Count OPEN\|CONFIRMED; OK\|UNAVAILABLE; format/aria |
| `src/components/OrgAppHeader.tsx` | Carrega avisos + incidentes; `key={organizationId}` |
| `src/components/AppHeader.tsx` | Badge após avisos; sem link; `data-org` + keys por org |
| `tests/open-incidents-count.test.ts` | Cap 99+; aria com total exato |

## Verificações (versão `9ad4b5c`)

- `npx vitest run tests/open-incidents-count.test.ts` — OK (**2**)
- `npx tsc --noEmit` — OK
- Código de entrega inalterado após o stamp (HEAD só docs/evidência)

## Parecer QA — APROVADO @ `9ad4b5c` (`9ad4b5c1d1f24020f0c562928eaf3bcff450a111`)

- Zero em OK; positivo; cap 99→99 / 100→99+; aria com total exato (vitest).
- UNAVAILABLE distinto de zero (microcopy + `data-open-incidents-status`).
- Badge após avisos, sem link/destino.
- **Troca de organização sem exibir contagem anterior:** `AppHeader` montado com `key={organizationId}` em `OrgAppHeader`; badge com `key={open-${organizationId}}` e `data-org={organizationId}`. Na troca de org o React desmonta o header/badge anteriores e monta instância nova com a contagem da org ativa — não há estado client persistido entre orgs.

## Parecer SegInfo — APROVADO @ `9ad4b5c` (`9ad4b5c1d1f24020f0c562928eaf3bcff450a111`)

- **Membership:** `countOpenIncidents` chama `requireMembership(userId, organizationId)` antes do `count`.
- **Acesso sem membership / falha de consulta:** `catch` → `{ status: "UNAVAILABLE" }` — sem retornar count nem detalhes.
- **Isolamento entre organizações:** `prisma.siteIncident.count({ where: { organizationId, status: { in: [OPEN, CONFIRMED] } } })` — filtro estrito pela org ativa; header sempre recebe o `organizationId` da página autenticada.
- Autenticado / `noindex`; sem rede, probes, scanners ou endpoints novos.

## Fila

**4** candidatas (acima do limiar ≤3). Sucessor condicional: busca por nome na lista (elegível, **sem GO**).
