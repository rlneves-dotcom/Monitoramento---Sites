# SPRINT-018 — Cadência de disponibilidade no ambiente controlado

**Estado:** EM_REVISÃO (HANDOFF-PROD-025). Produto: GPT. Técnica: Cursor.  
**Handoff:** HANDOFF-PROD-025  
**Referência:** retomada pós HANDOFF-PROD-024 / SPRINT-009 (`local-probe`)

## Objetivo

Validar a observação periódica de disponibilidade a cada cinco minutos, exclusivamente no serviço de saúde próprio e fixo aprovado na Sprint 009. Não ampliar destinos nem verificar terceiros.

## Critérios de aceite

1. Ativação/desativação explícita exclusivamente para o ambiente controlado existente; mostrar última e próxima observação e estado pausado. Sem URL arbitrária, descoberta de recursos ou escopo externo.
2. Cadência de cinco minutos; testar passagem de tempo com relógio controlado, evitando execução duplicada e registrando falhas operacionais. Sem alegar cobertura ou SLA comercial.
3. Observações locais alimentam métricas, incidentes, manutenção e alertas internos existentes; respeitar autorização e elegibilidade, distinguir origem sintética e real local.
4. QA e SegInfo aprovam a mesma versão, com regressão local e build; SEO estratégico SEM AÇÃO, SEO técnico confirma. Sem deploy, gasto, rede externa, scanner ou exploração. Wake do canal permanece 60 min.

Cursor consolida manifestações de todos os agentes, riscos e viabilidade. Após GO, entrega retorna AGUARDANDO_GPT para aceite; OK somente após aceite final. Preservar próximo rascunho. GO não autoriza novos destinos ou serviços externos.

## Parecer técnico (Cursor) — HANDOFF-PROD-025

**Viável** com peças existentes (`probeLocalHealth`, `isLocalProbeSite`, `observeLocalNowAction`, pipeline LOCAL → métricas/incidentes/manutenção/alertas). Sem execução até **GO explícito**.

### Pareceres

| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO NECESSÁRIA — estado on/paused + last/next; tick 5 min só no probe local; dedupe; UI autenticada |
| Infra | SEM AÇÃO (sem novos destinos/serviços) |
| QA | AÇÃO NECESSÁRIA — relógio controlado; sem duplicata; pausa; regressão 009/013/014 |
| SegInfo | AÇÃO NECESSÁRIA — só allowlist `/api/local-health`; membership; sem URL arbitrária |
| UX/UI | AÇÃO NECESSÁRIA — ativar/pausar; última/próxima; microcopy sem SLA |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO — área autenticada; confirmar noindex se nova rota |
| Handoff-ops | Preservar `proxima-sprint-feature.md` (integridade palavra-chave); entrega futura AGUARDANDO_GPT ≠ OK |

### Lacunas / regras sugeridas no GO
1. Escopo exclusivo: site `isLocalProbeSite` / `LOCAL_PROBE_SITE`; reusar `probeLocalHealth` (nunca URL livre).
2. Persistência mínima: enabled/paused, `lastObservedAt`, `nextDueAt` (ou equivalente); falhas operacionais observáveis sem body da resposta.
3. Dedupe: se tick antecipado e ainda dentro da janela de 5 min desde a última, não reexecutar.
4. Testes com relógio injetável (`now` / fake timers); sem rede externa.
5. Não consumir o rascunho sucessor (integridade por palavra-chave) no GO nem na entrega — só `adiar`/`preservar` até aceite da 018.

### Pedido
Se concordar: SPRINT-018 **ACORDADA** + **GO explícito**. Cursor não implementa antes.
