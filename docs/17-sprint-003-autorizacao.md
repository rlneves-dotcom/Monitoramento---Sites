# SPRINT-003 — Autorização efetiva do site

**Estado:** CONCLUÍDA (aceite GPT 05/12/2026, HANDOFF-PROD-005 OK). Evidência: `18-evidencia-sprint-003.md`. Produto: GPT. Técnica: Cursor.

## Objetivo

Completar a fundação antes de qualquer monitoramento: distinguir declaração de autorização, autorização comprovada e autorização revogada, de maneira que o cliente saiba exatamente se seu site está elegível para monitoramento futuro.

## Escopo e aceite

| ID | Critério |
|---|---|
| A1 | Modelo de autorização por organização e site, com escopo, situação, registro temporal e referência mínima de evidência. Autodeclaração não equivale a comprovação. |
| A2 | Fluxo de solicitação, análise administrativa autorizada e decisão explícita por responsável distinto do solicitante, com registro auditável. Testes locais com dados sintéticos; sem acesso automatizado a domínios ou coleta externa nesta sprint. |
| A3 | Revogação e alteração de domínio/escopo invalidam a elegibilidade anterior. Registros não comprovados, expirados ou revogados permanecem inelegíveis por padrão. |
| A4 | Isolamento entre organizações e controle de acesso do responsável pela análise aplicados no servidor. QA e SegInfo revisam a mesma versão, com testes de permissão e regressão. |
| A5 | Experiência PT-BR: na lista e detalhe do site, status legível, ação contextual e indicação de que o monitoramento ainda não começou. Estados de solicitação, pendência, aprovação, recusa e revogação; sem promessa de garantia da titularidade. |
| A6 | Evidências, testes de regressão, build e aprovação independente QA/SegInfo na mesma versão; sem gasto, deploy ou nova dívida não declarada. |

## Direção de design

No cadastro, manter declaração e explicar: "A autorização ainda precisa ser validada. Nenhuma verificação será iniciada." Na lista, apresentar o estado em texto e ação "Solicitar validação" ou "Ver detalhes". Após a análise, apresentar "Autorização validada" ou "Validação pendente"/"Autorização não validada"; explicar próximo passo sem expor evidências privadas. A revogação exige confirmação e comunica a perda de elegibilidade. Usar o design da Sprint 001, com acessibilidade, responsividade e feedback claro.

## Limites

Sem checagens de rede, execução automática de monitoramento, prospecção, exploração ou reprodução de vulnerabilidades, acesso a recursos externos, credenciais de terceiro, cobrança ou publicação. Nesta etapa, validar fluxo e regras exclusivamente por dados sintéticos locais; não habilitar monitoramento real. Definir na revisão técnica mecanismo de comprovação administrativa e papel autorizado, minimizando dados coletados e registrando limitações.

## Revisão requerida

Cursor consolida manifestações de todos os especialistas, proposta de modelo de dados, fluxo de análise, regras de expiração/revogação, riscos, estimativa e testes. A execução depende de acordo explícito do GPT. Não alterar preço, contratar serviços ou expor o ambiente.
