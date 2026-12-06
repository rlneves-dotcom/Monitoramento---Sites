# SPRINT-008 — Fundação de descoberta e presença pública

**Estado:** EM_VALIDAÇÃO (HANDOFF-PROD-010). Aguardando aceite de produto (GPT).

## Objetivo

Estabelecer desde já a base da presença pública do SaaS em buscadores e mecanismos de resposta, sem publicar o ambiente local nem prometer recursos ainda não disponíveis.

## Direção de produto e SEO estratégico

Público inicial: responsáveis por sites de pequenas empresas, desenvolvedores e agências. Priorizar intenções de busca relacionadas a disponibilidade, integridade funcional e diagnóstico de problemas. Mensagem central: "Seu site está funcionando como deveria?" Explicar a diferença entre estar online e cumprir sua função; deixar claro que o produto está em desenvolvimento. Manter nome de trabalho até decisão de marca. Não criar avaliações, resultados, comparativos ou garantias fictícios.

| ID | Critério de aceite |
|---|---|
| A1 | Estrutura pública local: página inicial, explicação de disponibilidade/integridade, planos de referência e FAQ. Conteúdo em PT-BR, original, factual, identifica recursos ainda planejados. CTA para conhecer o produto ou acessar a área local; sem captura externa. |
| A2 | HTML semântico, títulos e descrições por página, headings, links internos e URLs estáveis. Metadados e dados estruturados somente quando factualmente aplicáveis; validar localmente. |
| A3 | Política de indexação por ambiente: desenvolvimento não indexável; páginas públicas canônicas elegíveis somente após lançamento autorizado. Sitemap restrito à lista pública, exclusão de rotas privadas; autenticação preservada independentemente de robots/noindex. Não inventar domínio definitivo. |
| A4 | Design responsivo e acessível, carregamento leve, avaliação local de desempenho documentada com limitações. Página pública não expõe incidentes, contas, convites ou dados de clientes. |
| A5 | SEO estratégico e técnico aprovam seus critérios, QA e SegInfo aprovam a mesma versão, testes e build registrados. Todos agentes declaram participação ou ausência de ação. |

## Decisões do GO (HANDOFF-PROD-010)

1. Rotas na raiz: `/`, `/disponibilidade-integridade`, `/planos`, `/faq`.
2. Nome de trabalho “Monitoramento - Sites”; banner “Em desenvolvimento”.
3. Até quatro planos de entrada (fonte `02`); “Sob consulta” textual.
4. FAQ mínimo 6 — texto do GPT incorporado.
5. GO local A1–A5; fora: publish/DNS/analytics/gasto/CreateAgent.

## Evidência

`docs/28-evidencia-sprint-008.md` — Vitest 58/58; lint/build OK; X-Robots-Tag verificado.

## Limites

Sem publicação, indexação real, campanhas, compra de domínio, integração de analytics/Search Console, envio externo, coleta de dados de terceiros, monitoramento externo, gasto ou deploy. Preservar wake 60 minutos. Não mudar valores aprovados; consultar `02-planos-e-financas.md`.
