# Rascunho — implementar JSON-LD nas páginas públicas

## Proposta (sucessora A2 após entrega documental SPRINT-091)

**Problema e público.** O mapeamento `docs/203` define JSON-LD factual; falta a marcação no HTML das rotas `PUBLIC_PATHS`.

**Objetivo.** Implementar `<script type="application/ld+json">` conforme `docs/203`, validar parse local e **preservar** noindex, Disallow e X-Robots-Tag.

**Escopo.** Código local das páginas públicas + testes; sem rede, gasto, CreateAgent, deploy, publicação ou afrouxar indexação.

**Critérios de aceite propostos.** JSON-LD presente e parseável em cada `PUBLIC_PATHS`; campos ⊆ mapeamento 203; diretivas anti-indexação inalteradas; isolamento preservado.

Origem (mapeamento JSON-LD): consumida como SPRINT-091 (HANDOFF-PROD-157). Este arquivo é a candidata sucessora A2.

Sem número definitivo; **não constitui GO**. Aguardar promoção/revisão GPT no próximo ciclo.
