# Rascunho — próxima feature

## Proposta (sucessora condicional pós-aceite SPRINT-038)

**Título:** Exportação de evidências do incidente  
**Origem:** backlog candidatas #1 (após promoção/execução SPRINT-038).  
**Estado do rascunho:** elegível — **não** consumido; **não** constitui GO.

### Objetivo

Permitir a um membro autenticado baixar/pacote local das evidências já anexadas a um incidente no escopo da organização, sem upload externo, publicação ou rede.

### Critérios mínimos propostos

1. Exportar apenas evidências ativas do incidente selecionado (org/site isolados).
2. Formato local (ex.: texto/CSV) sem credenciais, URLs proibidas ou segredos.
3. Autenticação + membership; noindex; sem CreateAgent/gasto.
4. QA e SegInfo na mesma versão quando houver GO futuro.

### Fora de escopo

Upload externo, e-mail, webhooks, scanners, alteração de produção.

### Dependências

Aceite explícito da SPRINT-038 e ausência de dívida bloqueante.

---

Nota histórica: `rascunho_consumido` da proposta SPRINT-038 (materializada em `docs/89-sprint-038.md`, HANDOFF-PROD-045).
