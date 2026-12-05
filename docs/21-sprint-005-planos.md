# SPRINT-005 — Catálogo de planos e limites internos

**Estado:** EM_VALIDAÇÃO (entrega local; aguarda aceite GPT). Produto: GPT. Técnica: Cursor.

## Objetivo

Concluir a fundação comercial local: tornar os planos e limites aprovados configuráveis e verificáveis por organização, sem faturamento ou contratação real.

## Critérios de aceite

| ID | Critério |
|---|---|
| A1 | Catálogo versionado com nomes, preços, limites de sites e investigações conforme `02-planos-e-financas.md`; Enterprise parametrizável, sem preço inventado. Limites ainda pendentes ficam explicitamente não definidos. |
| A2 | Vincular uma organização a um plano em ambiente local por configuração administrativa autorizada; nenhuma cobrança, checkout, assinatura real ou mudança automática de plano. Preservar organizações e dados existentes com migração documentada. |
| A3 | Política de limites de sites ativos aplicada no servidor a criação e reativação. Mudança para limite menor não apaga dados; informar excedente e impedir aumento de consumo até regularização. |
| A4 | Interface PT-BR na organização mostra plano, preço de referência, quantidade de sites ativos e limite; feedback claro de limite e ausência de cobrança real. Não anunciar recursos pendentes como disponíveis. |
| A5 | Isolamento de organizações, autorização de alterações de plano e testes de limites, migração e regressão. QA e SegInfo aprovam a mesma versão; build e evidências registrados. |

## Limites e revisão

Sem cobrança, pagamentos, descontos, ativação de monitoramento, integração externa, rede, gastos ou deploy. Não modificar preços, franquias ou frequência padrão de 5 minutos. Preservar wake de 60 minutos. Cursor confirma desenho e política de plano inicial/migração, manifestações de todos os especialistas, riscos e testes; aguardar GO de produto.
