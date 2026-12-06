# Rascunho — próxima feature

## Proposta (sucessora condicional pós-aceite SPRINT-039)

**Título:** Inventário de conectores locais  
**Origem:** backlog candidatas #1 (após promoção/execução SPRINT-039).  
**Estado do rascunho:** elegível — **não** consumido; **não** constitui GO.

### Objetivo

Listar, na área autenticada, os conectores configuráveis e seu estado local (presente/ausente/configurado), sem ativar rede externa nem credenciais.

### Critérios mínimos propostos

1. Inventário somente leitura a partir de configuração/dados já locais.
2. Isolamento por organização; autenticação; noindex.
3. Sem disparar conectores, scanners ou chamadas de rede.
4. QA e SegInfo na mesma versão quando houver GO futuro.

### Fora de escopo

Ativação de conectores, OAuth, rede, CreateAgent, gasto.

### Dependências

Aceite explícito da SPRINT-039 e ausência de dívida bloqueante.

---

Nota histórica: `rascunho_consumido` da proposta SPRINT-039 (materializada em `docs/91-sprint-039.md`, HANDOFF-PROD-046).
