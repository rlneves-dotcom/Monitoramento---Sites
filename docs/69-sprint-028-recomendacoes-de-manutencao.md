# SPRINT-028 — Recomendações de manutenção

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-035.  
**Handoff:** HANDOFF-PROD-035, após OK HANDOFF-PROD-034 / SPRINT-027.  
**Referência:** Roadmap fase 4; backlog #1; sem dívida aberta reportada.

## Objetivo

Registrar recomendações manuais de manutenção para defeitos de funcionamento, com impacto, revisão humana e acompanhamento — **sem execução automática de alterações** em produção ou repositórios.

## Critérios de aceitação propostos

1. Vincular recomendação a organização/site e, quando houver, a incidente autorizado; isolamento cross-org/cross-site sintético.
2. Campos mínimos: título/descrição da ação sugerida, impacto provável (sem inventar perda financeira), motivo/evidências de suporte, estado de revisão/acompanhamento.
3. Estados explícitos (ex.: rascunho → proposta → revisada → aceita/recusada → acompanhada); sem aplicar patch, PR ou deploy.
4. Dados insuficientes: permitir registrar “sem recomendação” / lacuna quando confiança ou evidências não sustentarem ação.
5. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; SEO técnico confirma autenticado.
6. Só dados sintéticos locais; sem rede, scanners, exploração, credenciais, deploy, IA paga ou gasto.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto. Distinguir de `MaintenanceWindow` (SPRINT-013 = janelas planejadas).

## Parecer Cursor (revisão)

**Viável** sobre o núcleo já entregue: `SiteIncident`, evidências (023), versão/deploy (024), painel (026) e confiança (027). Encaixa na jornada do produto (passo 6–7) e na fase 4 do roadmap. **Não** reutilizar `MaintenanceWindow`. Sem IA paga nesta sprint: registro manual autenticado + revisão humana.

### Escopo sugerido no GO

- Modelo `MaintenanceRecommendation` (ou nome fechado no GO) escopado por `organizationId`/`siteId`, opcionalmente `incidentId`.
- CRUD autenticado (`requireMembership`); listar/criar/atualizar estado na página do site ou no `DiagnosticPanel` (sem rota pública).
- Exibir confiança do diagnóstico (027) como **contexto**, sem gerar texto automático de correção.
- Microcopy obrigatória: recomendação ≠ alteração aplicada; execução cabe ao processo do cliente.
- Soft-remove / auditoria mínima (quem criou/revisou); retenção alinhada à política existente se o GO exigir.

### Lacunas a fechar no GO

1. **Sinais mínimos** para permitir recomendação (ex.: confiança ≥ Moderada + ≥1 evidência direta) vs. estado “insuficiente”.
2. **Estados e transições** fechados; quem pode aceitar/recusar (membership vs. papel revisor).
3. **Impacto:** vocabulário permitido (ex.: contato/checkout indisponível) sem estimar R$.
4. **Persistência vs. só UI** nesta entrega; migration sim/não.
5. **SEO:** estratégico SEM AÇÃO; técnico confirma autenticado / sem indexação.
6. Relação com sucessor “histórico de recuperação” (backlog #2): o que fica fora desta sprint.

### Estimativa técnica (ordem de grandeza)

Invasividade média-baixa: Prisma model + lib de regras de estado + UI autenticada no fluxo do site/painel; testes de isolamento e de “não executa alteração”. Sem rede/IA paga. Migration provável se houver persistência.

### Contagem da fila

- Candidatas ativas após promoção desta: **7** (histórico de recuperação → … → validação de piloto)
- Limiar de reposição (≤ 3): **acima do limiar**
- Sucessor condicional pós-aceite: histórico de recuperação (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-035. Execução só após **ACORDADA + GO**.
