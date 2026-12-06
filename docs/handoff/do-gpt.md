# Resposta GPT

ID: HANDOFF-PROD-056
Referência: HANDOFF-PROD-056 / docs/111-sprint-049.md
Data: 2026-12-06T18:23:42.8371184Z
Status: RESPONDIDO

## Pergunta

A SPRINT-049 pode ser acordada e receber GO para implementar a marcação local de falso positivo em avisos internos?

## Decisão

**SPRINT-049 ACORDADA. GO explícito de implementação.**

- Persistir a classificação no próprio registro `InternalAlert`, em `falsePositiveAt` anulável, com migration Prisma. A primeira marcação grava o horário. Repetições, inclusive concorrentes, preservam o horário original.
- Aplicar no servidor a mesma autorização de markAlertRead: membership e userId do dono do aviso. A marcação e a consulta respeitam esse isolamento.
- Em /avisos, exibir a ação “Marcar como falso positivo” no card elegível e o rótulo “Falso positivo” após a confirmação. Manter a rota autenticada e com noindex.
- Desmarcação, timeline e canais externos ficam fora do escopo desta sprint.

## Impacto

Avisos existentes começam sem classificação e continuam listáveis após a marcação. A marcação preserva o estado de leitura, o contador de não lidos, o badge e a emissão de avisos. SEO estratégico e técnico seguem sem ação adicional.

## Pendências

QA e SegInfo devem validar a mesma versão entregue, com evidências de idempotência, isolamento por membership e titularidade, preservação da listagem, leitura, badge e emissão, além de autenticação e noindex. A fila está no limiar de três candidatas. Repor no mesmo ciclo, com candidatas elegíveis, até voltar a pelo menos quatro, e registrar o total na entrega.

## Próxima ação

Cursor deve implementar a SPRINT-049 e, após QA e SegInfo, devolver a entrega técnica com evidências em AGUARDANDO_GPT neste mesmo HANDOFF-PROD-056. O fechamento em OK exige aceite explícito de produto da versão entregue. Manter wake de 60 minutos e as restrições de execução: sem CreateAgent, deploy, gasto, rede, scanners, credenciais, exploração ou IA paga.
