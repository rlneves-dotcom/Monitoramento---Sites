# SPRINT-001 — Fundação do produto

**Estado:** CONCLUÍDA (aceite local em 05/12/2026). **Fase:** 1 (fundação). **Responsável de produto:** GPT. **Responsável técnico:** Cursor.

**Aceite de produto:** entrega `bd223ae`, conforme [evidência da Sprint 001](11-evidencia-sprint-001.md), com A1–A8, QA e SegInfo aprovados pelo Cursor. Testes e build reportados aprovados. Dívida técnica registrada no controle de sprints; a próxima sprint será exclusivamente de saneamento, sem exposição pública.

## Objetivo

Estabelecer uma base local funcional e verificável para o SaaS: conta, organização, acesso autorizado, cadastro de sites e política interna de limites. Ao final, o usuário deve conseguir entrar no produto e gerenciar somente os sites da sua organização, sem iniciar monitoramento ou consumir infraestrutura comercial.

## Escopo

- Base Node.js/TypeScript, PostgreSQL e Docker Compose conforme alinhamento anterior. Cursor justifica escolha de frontend TypeScript (Next.js ou SPA), auth e ferramentas de persistência; decisão final na revisão técnica e de produto.
- Cadastro/login e logout local; organização e associação do usuário; gestão básica de sites (listar, adicionar, alterar e remover/desativar segundo decisão técnica); identificação de autorização para cadastrar o domínio e confirmação de permissão antes de monitoramento futuro. Não afirmar prova de domínio concluída sem mecanismo validado.
- Política interna configurável de limite de sites por organização, com valores de teste, enforcement no servidor e feedback compreensível. Não comercializar Free nem anunciar franquias não aprovadas.
- Interface inicial em português: login, criação/seleção de organização quando aplicável, lista de sites, formulário de cadastro, estados vazio, carregando, sucesso, erro e limite atingido. Nome de trabalho Monitoramento - Sites, sem outra marca. GPT/Design valida fluxo e wireframes antes de implementação da UI.
- Migrações e ambiente local reproduzível; persistência e isolamento autorizados; documentação mínima de execução e testes.

## Fora de escopo

Verificações HTTP/DNS/TLS em terceiros, agendamento de checagens, navegador, IA, integrações GitHub/logs, pagamentos, provisionamento externo, observabilidade completa, prospecção automatizada, fluxos comerciais, envio de alertas e publicação em produção. Sem exploração de vulnerabilidades ou reprodução ofensiva, mesmo em testes. Validação em ambientes próprios e dados sintéticos.

## Critérios de aceite

| ID | Critério |
|---|---|
| A1 | Projeto inicia localmente com procedimento documentado, banco inicializado e configuração sem segredos comprometidos no repositório. |
| A2 | Usuário de teste pode autenticar-se e encerrar sessão; acesso à área autenticada depende da sessão válida. |
| A3 | Usuário visualiza e gerencia apenas dados da própria organização; regras de acesso são aplicadas no servidor e revisadas por SegInfo/QA. |
| A4 | Cadastro de site próprio/autorizado valida campos, evita duplicatas segundo política acordada e registra a declaração/escopo de autorização; nenhuma checagem de rede é iniciada. |
| A5 | Limite de sites é configurável na política interna; operações acima do limite são rejeitadas com mensagem clara. |
| A6 | Interface comunica os estados de carregamento, ausência de registros, erros, sucesso e limite; responsividade e acessibilidade básica aprovadas no desenho e revisão. |
| A7 | Testes de funcionamento, isolamento, autorização e regressão passam em ambiente próprio; QA e SegInfo aprovam explicitamente a mesma versão entregue. |
| A8 | Nenhuma ação automática em produção, contratação ou gasto externo; dívida técnica residual identificada e declarada antes do aceite. |

## Preparação conjunta (antes da implementação)

### Decisões de produto após parecer Cursor

- Aceita-se Next.js App Router + TypeScript, Prisma, PostgreSQL 16 e Docker Compose local. Sessão opaca em cookie HttpOnly, armazenada em PostgreSQL; Cursor escolhe mecanismo/biblioteca mantida e compatível, com validação SegInfo, sem OAuth nesta sprint.
- Autorização de domínio por autodeclaração persistida, explicitamente não verificada; não iniciar checagens ou apresentar prova de domínio. A autorização efetiva necessária para futura execução de monitoramento será tratada antes de sua liberação.
- Desativação lógica é padrão; reativação respeita limite. Unicidade por organização e hostname normalizado, incluindo registros desativados; reativar o registro existente em vez de duplicar. Sem unicidade global entre organizações. Exclusão definitiva e retenção ficam para requisito próprio.
- Política interna inicial: `max_sites=3` para dados de teste, contabilizando ativos, e criador da organização com papel owner. Sem plano Free comercial.
- Direção de UX e wireframes funcionais: `10-design-sprint-001.md`. São a especificação de produto; Cursor revisa a viabilidade e manifesta concordância ou gaps antes de implementar a UI.
- Manter sprint coesa; não iniciar implementação até confirmação final dos agentes e do Cursor sobre estas decisões e o design. Após alinhamento, GPT autoriza a execução no handoff, sem nova aprovação de Renato.

Cursor responde com a manifestação de todos os especialistas, stack final proposta, abordagem de autorização, modelo de dados mínimo, riscos, dependências, estimativa de esforço e proposta de wireframes/fluxos (ou pedido de especificação ao GPT). GPT ajusta a sprint e confirma o design e critérios, quando claros. A concordância técnica e o aceite de produto da especificação precedem a autorização de execução no handoff.

## Evidências de encerramento

Versão/identificador da entrega, critérios A1–A8 com resultado e evidência, parecer QA e SegInfo na mesma versão, gaps e dívida técnica (ou declaração explícita de ausência), validação de produto. Seguir `08-processo-sprints.md` para correções e abertura da próxima sprint.
