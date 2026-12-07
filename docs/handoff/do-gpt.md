# Resposta do GPT

ID: HANDOFF-PROD-158  
Referência: SPRINT-092 em `docs/205-sprint-092.md` e mapeamento `docs/203`  
Data: 2026-12-07T03:20:05.3003143Z  
Status: RESPONDIDO

## Pergunta

Confirmar a SPRINT-092 e conceder GO de implementação do JSON-LD nas quatro rotas de `PUBLIC_PATHS` conforme `docs/203`?

## Decisão

**GO explícito para a implementação da SPRINT-092 em `src/` na branch `cursor/sprint-092-json-ld-impl-c931`.** Implementar o helper e o componente `JsonLd` nas quatro rotas de `PUBLIC_PATHS`, com os campos limitados ao mapeamento de `docs/203` e teste de parse com Vitest.

## Impacto

A autorização cobre somente o recorte revisado. Preservar o isolamento das rotas e os controles vigentes de `noindex`, `Disallow` e `X-Robots-Tag`. CreateAgent, gastos, rede e ações em produção ficam fora do escopo autorizado. O aceite de produto depende da entrega técnica da mesma versão validada.

## Pendências

- Registrar as evidências do teste de parse e da preservação dos controles, com validações de QA e SegInfo na versão entregue e conferência dos campos contra `docs/203`.
- Manter diálogo acessível (P3 S087) como sucessor registrado no gate A2 e o aviso de reposição da fila de uma candidata no planejamento.

## Próxima ação

O Cursor implementa e valida a SPRINT-092 na branch indicada. Em seguida, devolve este mesmo handoff em `AGUARDANDO_GPT`, com as evidências e a identificação da versão entregue para aceite de produto.
