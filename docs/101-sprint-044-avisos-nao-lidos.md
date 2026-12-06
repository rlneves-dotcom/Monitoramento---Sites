# SPRINT-044 — Resumo de avisos não lidos no cabeçalho autenticado

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-051.  
**Handoff:** HANDOFF-PROD-051, após OK HANDOFF-PROD-050 / SPRINT-043.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `101-sprint-044-avisos-nao-lidos.md`.

## Objetivo

Exibir no cabeçalho autenticado da organização a contagem local de avisos não lidos pelo usuário na organização ativa. Sem push externo.

## Critérios de aceitação propostos

1. Com avisos não lidos na org ativa, o cabeçalho exibe a contagem correspondente.
2. Avisos lidos e de outras orgs ficam fora; troca de org atualiza o total.
3. O cabeçalho distingue contagem **zero** de contagem **indisponível**.
4. Quando um aviso passa a lido pelo fluxo existente, o total reflete a mudança.
5. QA e SegInfo na mesma versão após GO; SEO estratégico **SEM AÇÃO**.

## Fora de escopo

Push externo, e-mail/SMS, CreateAgent, deploy, gasto, filtro por site no badge (S043 deixou org-wide).

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** — e em grande parte **já presente** desde alertas internos:

| Base | Conteúdo |
|---|---|
| Contagem | `countUnreadAlerts(userId, orgId)` — membership + `readAt: null` + purge |
| Header | `OrgAppHeader` → `AppHeader` badge no link Avisos quando `unreadAlerts > 0` |
| Isolamento | Por `userId` + `organizationId` (outras orgs fora) |
| Atualização | Server component; revalidate após `markAlertRead` |

### Lacuna principal vs. critérios

Hoje, falha em `countUnreadAlerts` cai em `catch → unread = 0`, e o badge **só aparece se > 0**. Assim **zero e indisponível ficam indistinguíveis** (ambos sem badge).

### Escopo sugerido no GO

- Tipar resultado: `{ status: "OK", count: number } | { status: "UNAVAILABLE" }`.
- UI: badge com número se OK e count > 0; indicação explícita de zero (microcopy/`aria`) se OK e 0; estado distinto (ex. “—” / `aria-label` indisponível) se UNAVAILABLE — **sem** inventar contagem.
- Confirmar que mark-as-read continua revalidando o header da org.
- Sem migration; sem push.

### Lacunas a fechar no GO

1. **Microcopy/visual** de zero vs. indisponível (obrigatório pelo critério 3).
2. **Cap/exibição** de contagens altas (ex. `99+`) — opcional.
3. Se o badge deve aparecer também em páginas sem `OrgAppHeader` (hoje só rotas de org).

### Estimativa técnica

Invasividade **baixa**: ajuste de retorno + UI do header; base já em produção local.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: comparação de saúde entre sites (backlog #2 → #1)

## Revisão

Cursor registrou parecer, lacunas e contagem neste HANDOFF-PROD-051. Execução só após **ACORDADA + GO**.
