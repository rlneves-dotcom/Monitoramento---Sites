# SPRINT-034 — Administração comercial local

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-041.  
**Handoff:** HANDOFF-PROD-041, após OK HANDOFF-PROD-040 / SPRINT-033.  
**Referência:** backlog #1; sem dívida aberta reportada.

## Objetivo

Estado de plano e **histórico de consumo** para suporte local — sem transação real, cobrança ou alteração de preços.

## Critérios de aceitação propostos

1. Owner (ou operador fechado no GO) vê plano vigente + consumo com histórico no período acordado; totais conciliáveis com fontes existentes.
2. Microcopy deixa claro: sem cobrança, sem fatura, sem alteração de preços nesta superfície.
3. Isolamento por organização; autenticação; sem rota pública indexável.
4. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; SEO técnico confirma noindex/auth.
5. Só dados sintéticos locais; sem gateway, rede de pagamento, deploy, IA paga ou gasto.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** reaproveitando o núcleo já entregue:

| Base | Conteúdo |
|---|---|
| Planos | `/org/[orgId]/plano`, `getOrgPlanView`, catálogo (`plans`) |
| Consumo mês | SPRINT-030 — `getOrgUsageView` / `OrgUsagePanel` (mês civil America/Sao_Paulo) |
| Suporte | Owner-only hoje no consumo detalhado |

### Escopo sugerido no GO

- **Operador:** owner da org (alinha a 030); “suporte” = visão para o próprio owner/admin local, não console multi-tenant.
- **Fluxo prioritário:** consultar estado do plano + histórico de consumo (N meses civis ou lista de períodos), somente leitura nesta sprint se o GO quiser evitar misturar com “Alterar plano” já existente.
- **Resultado:** tela autenticada com plano, limites, consumo atual e histórico mensal; microcopy anti-cobrança.
- **Exclusões explícitas:** gateway, fatura, cobrança, alteração de preços do catálogo, provisionamento externo, publicação.

### Lacunas a fechar no GO

1. **Diferencial vs. `/plano` + painel 030** — o que é “histórico” (últimos N meses? eventos?).
2. **Alterar plano** (já na página): permanece como está / fora do escopo novo / escondido nesta entrega.
3. **Profundidade do histórico** e fonte (recomputar por mês vs. tabela de snapshots).
4. **Permissão** (só owner vs. reviewer).

### Estimativa técnica (ordem de grandeza)

Invasividade baixa–média: estender `usage` com janelas mensais anteriores + UI no `/plano` (ou seção “suporte”); sem pagamento.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — reposição cabe ao GPT no próximo GO/aceite
- Sucessor condicional pós-aceite: validação de piloto (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-041. Execução só após **ACORDADA + GO**.
