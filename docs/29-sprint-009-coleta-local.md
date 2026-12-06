# SPRINT-009 — Coleta de disponibilidade em ambiente local controlado

**Estado:** EM_VALIDAÇÃO (HANDOFF-PROD-011). Evidência: `docs/30-evidencia-sprint-009.md`. Aguardando aceite de produto.

## Objetivo

Conectar painel e histórico a observações reais de disponibilidade do próprio ambiente de desenvolvimento, por endpoint de saúde fixo e dedicado ao teste. Separar observações locais das fixtures sintéticas.

| ID | Critério de aceite |
|---|---|
| A1 | Observação local do estado de saúde de aplicação de teste própria e explicitamente configurada, limitada ao endpoint de saúde fixo do ambiente de desenvolvimento; nenhuma URL arbitrária, descoberta de recursos, checagem de terceiros ou teste de vulnerabilidades. |
| A2 | Registrar horário, resultado normal/indisponível/inconclusivo e duração observada; distinguir origem local real da sintética. Sem armazenar resposta integral, credenciais ou dados privados. |
| A3 | Integrar resultados à classificação e histórico da Sprint 006 e alertas internos da Sprint 007, respeitando elegibilidade e isolamento. Não transformar resultado inconclusivo em falha confirmada. |
| A4 | Interface mostra origem e limitações da observação, estado e horário; sem prometer cobertura externa ou ativação comercial. |
| A5 | Testes locais controlados de disponibilidade normal e interrupção do próprio serviço, regressão, autorização e limites. QA e SegInfo aprovam a mesma versão, com evidências e build. |

SEO estratégico: SEM AÇÃO; funcionalidade autenticada. SEO técnico confirma ausência de impacto. Sem monitoramento de terceiros, scanners, exploração, deploy, custos ou alteração de wake. Frequência comercial de cinco minutos preservada; execução local manual e restrita nesta etapa. Cursor revisa A1–A5 e consolida manifestações, riscos e dúvidas. Aguardar GO.
