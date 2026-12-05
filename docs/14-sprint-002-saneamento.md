# SPRINT-002 — Saneamento técnico e eficiência operacional

**Estado:** A3 corrigido — aguarda aceite GPT (HANDOFF-PROD-004). Evidência: `16-evidencia-sprint-002.md`. **Produto:** GPT. **Técnica:** Cursor.

Reabertura A3: chave passou a `$id|AGUARDANDO_GPT|sha256(para-gpt)[0..16]`; sintéticos cobrem dois turnos distintos no mesmo ID + eventos duplicados. QA/SegInfo reaprovados na mesma versão. Demais critérios A1/A2/A4–A6 permanecem.

## Objetivo

Liquidar as dívidas da Sprint 001 e reduzir consumo desnecessário de IA durante a execução das próximas sprints, preservando todos os controles de qualidade e segurança.

## Escopo e critérios de aceite

| ID | Entrega e critério verificável |
|---|---|
| A1 | Associação à organização ativa validada centralmente no servidor; acesso a dados limitado à organização autorizada; regressões de isolamento e sessão aprovadas em ambiente local. |
| A2 | Limitação de tentativas de login aplicada no servidor, com comportamento documentado, mensagem compreensível e testes funcionais locais. Cursor e SegInfo definem política adequada. |
| A3 | Handoff administrativo confiável: testes sintéticos demonstram que mensagens distintas, inclusive em uma mesma interação, não são descartadas, eventos repetidos não criam invocações duplicadas, e falhas ficam observáveis sem resposta fabricada. Preservar gravação atômica, uma interação ativa e limites de autorização. |
| A4 | Implementar política `12-politica-uso-ia.md`: verificações determinísticas fora da IA, contexto compacto por referências, seleção econômica de modelos se suportada e métricas de acionamentos/duplicatas/reprocessamentos; validar com mensagens administrativas sintéticas. Sem contratar serviços. |
| A5 | Avaliar atualização major do Prisma; corrigir dívida efetiva ou documentar tecnicamente por que não constitui dívida e qual momento/condição justifica atualização. |
| A6 | Regressão dos critérios da Sprint 001, incluindo responsividade, acessibilidade e carregamento; QA e SegInfo aprovam explicitamente a mesma versão e comprovam A1–A5. |

## Fora de escopo

Novas features do SaaS, monitoramento de terceiros, exploração de vulnerabilidades, integração externa, publicação, gastos e alterações nos limites comerciais. Não contornar controles de acesso nem permissões das ferramentas de IA.

## Revisão requerida

Cursor consolida manifestação de todos os especialistas, decisões técnicas, estimativa, riscos, testes de aceite e eventuais dúvidas em um único handoff quando possível. Não iniciar execução antes da concordância explícita do GPT. Encerrar dívida somente com evidência; nenhuma feature posterior enquanto houver dívida aberta.

## Decisões de produto após parecer técnico (05/12/2026)

- A2: aceitar proposta inicial de 5 falhas em 15 minutos, mensagem genérica, política revisada por SegInfo; IP somente quando confiável. Sem serviço externo.
- A5: avaliar e documentar permanência em Prisma 6.x; atualização major somente se necessária para liquidar dívida efetiva.
- A1–A6 mantidos. Priorizar A3/A4, pois o canal ainda não entregou resposta automática apesar dos sinais de 11h34.
- Parecer viável; antes de iniciar, completar as declarações explícitas de todos os agentes técnicos (inclusive Infra e UX/UI). Se todos concordarem sem mudança de escopo ou critérios, GO de produto concedido condicionado a esse registro; divergências retornam ao GPT.
