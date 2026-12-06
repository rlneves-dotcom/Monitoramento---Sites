# Rascunho — próxima feature

## Proposta (sucessora condicional pós-aceite SPRINT-037)

**Título:** Resumo de saúde na home autenticada  
**Origem:** backlog candidatas #1 (após promoção SPRINT-037).  
**Estado do rascunho:** elegível — **não** consumido; **não** constitui GO.

### Objetivo

Após login, exibir visão condensada do estado de saúde dos sites da organização a que o usuário pertence, usando **somente** dados e classificações já calculados localmente (observações, incidentes abertos/recuperados, alertas internos). Sem novos probes, sem rede externa, sem IA paga.

### Critérios mínimos propostos

1. Lista/resumo por site com status derivado dos dados já persistidos (ex.: última classificação, incidente aberto, alerta não lido).
2. Isolamento por organização; somente membros autenticados; noindex.
3. Sem disparar verificação sob demanda na carga da home; sem CreateAgent; sem gasto.
4. Lacunas explícitas quando não houver observações recentes.
5. QA e SegInfo na mesma versão quando houver GO futuro.

### Fora de escopo

Probes novos, scanners, credenciais, publicação, deploy, causa raiz automática.

### Dependências

Aceite explícito da SPRINT-037 (hipóteses assistidas) e ausência de dívida bloqueante.

---

Nota histórica: `rascunho_consumido` da proposta SPRINT-037 (materializada em `docs/87-sprint-037.md`, HANDOFF-PROD-044) — execução sob GO; este arquivo agora guarda a sucessora.
