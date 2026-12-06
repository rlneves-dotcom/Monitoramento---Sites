# SPRINT-041 — Registro de decisões humanas do piloto

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-048.  
**Handoff:** HANDOFF-PROD-048, após OK HANDOFF-PROD-047 / SPRINT-040.  
**Referência:** backlog #1 (promovida); sem dívida aberta reportada. Doc: `95-sprint-041.md`.

## Objetivo

Manter um histórico autenticado dos vereditos humanos do checklist do piloto (**continuar / ajustar / parar**), sem automação de go-live.

## Critérios de aceitação propostos

1. Persistir cada veredito com autor autenticado, data/hora, site e organização.
2. Autenticação para registrar e consultar; isolamento por site/org; noindex.
3. Registrar veredito **não** dispara deploy, rede externa ou CreateAgent.
4. QA e SegInfo na mesma versão após GO; SEO estratégico **SEM AÇÃO**.

## Fora de escopo

Automação de go-live, deploy, integrações de rede, CreateAgent, gasto adicional.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** sobre a base já entregue:

| Base | Conteúdo |
|---|---|
| SPRINT-035 | `PilotValidationPanel` + `pilot-validation.ts` (checklist + veredito **só em sessão**) |
| Authz | `requireMembership` / papéis existentes; página do site com noindex |
| Padrão de persistência | similar a evidências / recomendações (modelo + action + lista) |

### Escopo sugerido no GO

- **Modelo:** tabela local (ex. `PilotHumanVerdict`) com `organizationId`, `siteId`, `createdByUserId`, `verdict` ∈ {CONTINUE, ADJUST, STOP}, `createdAt`; sem campos de rede/credencial.
- **UI:** no `PilotValidationPanel`, trocar `useState` por server action de persistência + lista cronológica dos vereditos do site (somente leitura dos já gravados).
- **Papel:** fechar no GO (membership vs. reviewer/owner).
- **Fora:** efeitos colaterais (deploy, e-mail, webhooks).

### Lacunas a fechar no GO

1. **Papel** autorizado a registrar vs. só consultar.
2. **Enum fechado** dos vereditos (alinhar microcopy Seguir/Ajustar/Encerrar).
3. **Retenção / limite** de histórico por site (se houver).
4. **Nota opcional** livre (com sanitização) vs. só o código do veredito.

### Estimativa técnica (ordem de grandeza)

Invasividade baixa–média: migration Prisma + lib/actions + ajuste do painel cliente → formulário servidor + timeline.

### Contagem da fila

- Candidatas ativas após promoção desta: **3**
- Limiar de reposição (≤ 3): **no limiar** — GPT deve repor ou explicitar marco com autorização Renato no próximo GO/aceite
- Sucessor condicional pós-aceite: linha do tempo unificada do incidente (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-048. Execução só após **ACORDADA + GO**.
