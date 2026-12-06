# SPRINT-033 — Experiência de onboarding

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-040.  
**Handoff:** HANDOFF-PROD-040, após OK HANDOFF-PROD-039 / SPRINT-032.  
**Referência:** backlog #1; sem dívida aberta reportada.

## Objetivo

Orientação guiada para o **primeiro uso** autenticado: cadastro, organização, autorização/configuração inicial e estados de recursos ainda não disponíveis — sem publicação, provisionamento externo, cobrança ou IA paga.

## Critérios de aceitação propostos

1. Fluxo autenticado cobre cadastro → organização → primeira ação concluída, com microcopy de progresso e conclusão.
2. Estados vazios e “recurso ainda não disponível” são explícitos (sem falso pronto-para-produção).
3. Isolamento por usuário/org; sem rota pública indexável no onboarding privado.
4. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO** no privado; SEO técnico confirma noindex/auth.
5. Só dados sintéticos locais; sem rede, scanners, exploração, credenciais, deploy, gasto.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** com base no fluxo já existente:

| Etapa atual | Superfície |
|---|---|
| Cadastro / login | `/cadastro`, `/login` → redirect `/organizacao` |
| Org | `/organizacao` (lista + `OrgCreateForm`; empty-state se sem membership) |
| Sites | `/org/[orgId]/sites` + `/sites/novo` |

Não há checklist guiado, marcação de “primeira ação concluída” nem mapa de recursos indisponíveis.

### Escopo sugerido no GO

- **Público:** usuário autenticado no primeiro uso (owner da org criada); convidados/reviewers fora ou fase 2.
- **Conclusão do onboarding (definição a fechar):** criar org **e** cadastrar o primeiro site **ou** só criar org — preferência técnica: **org + primeiro site** (alinha ao lead atual “gerenciar sites”).
- **Formato:** checklist/painel contextual nas rotas existentes (sem wizard modal pesado); estados “ainda não disponível” para itens fora do GO (ex.: alertas externos, cobrança).
- **Fora:** e-mail transacional, OAuth, tour de produto pago, auto-provisionamento, publicação.

### Lacunas a fechar no GO

1. **Definição de “primeira ação concluída”** (org vs org+site).
2. Persistência do progresso (só UI derivada do estado vs. flag/`completedAt`).
3. Lista fechada de passos e de “ainda não disponível”.
4. Se o checklist aparece só com 0 sites / 0 orgs ou também como painel dismissível.

### Estimativa técnica (ordem de grandeza)

Invasividade baixa: composição de empty-states + checklist derivado de memberships/sites; sem novos serviços externos.

### Contagem da fila

- Candidatas ativas após promoção desta: **4**
- Limiar de reposição (≤ 3): **acima do limiar**
- Sucessor condicional pós-aceite: administração comercial local (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-040. Execução só após **ACORDADA + GO**.
