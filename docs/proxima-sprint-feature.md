# Rascunho — próxima feature

## Proposta (sucessora condicional pós-aceite SPRINT-040)

**Título:** Registro de decisões humanas do piloto  
**Origem:** backlog candidatas #1 (após promoção/execução SPRINT-040).  
**Estado do rascunho:** elegível — **não** consumido; **não** constitui GO.

### Objetivo

Histórico autenticado de vereditos do checklist de piloto (continuar / ajustar / parar), sem automação de go-live.

### Critérios mínimos propostos

1. Persistir veredito humano com autor, horário e site/org.
2. Autenticação; isolamento; noindex.
3. Sem disparar deploy, rede ou CreateAgent.
4. QA e SegInfo na mesma versão quando houver GO futuro.

### Fora de escopo

Automação de go-live, rede, gasto.

### Dependências

Aceite explícito da SPRINT-040 e ausência de dívida bloqueante.

---

Nota histórica: `rascunho_consumido` da proposta SPRINT-040 (materializada em `docs/93-sprint-040.md`, HANDOFF-PROD-047).
