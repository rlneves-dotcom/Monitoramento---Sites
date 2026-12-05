# Organização conjunta — GPT e Cursor

**Projeto:** Monitoramento - Sites. **Patrocinador:** Renato. **Estado:** papéis definidos; execução técnica pendente de coordenação.

## Equipes

| Campo | GPT | Cursor |
|---|---|---|
| Produto | PO, visão, roadmap, backlog, aceite de negócio | estimativas, dependências, viabilidade |
| Design | UX/UI conceitual, identidade, conteúdo, protótipos | UX/UI técnico, implementação e acessibilidade técnica |
| Estratégia | mercado, diferenciação, aquisição e comunicação | suporte técnico a experimentos aprovados |
| Economia | precificação, cenários, sustentabilidade | métricas reais de custo, capacidade e consumo |
| Qualidade | revisão de valor, clareza e confiança | QA, testes de funcionamento e regressão |
| Engenharia | requisitos e trade-offs de produto | Full-stack, Infra, SegInfo e demais especialistas técnicos |

Papéis GPT são especialistas reutilizáveis definidos por arquivos, acionados pelo coordenador quando necessários, não processos permanentes nem Custom GPTs já publicados. Ambas as partes podem criar papéis adicionais conforme a necessidade real, sem duplicar responsabilidades. Não acionar todos os agentes para toda tarefa.

## Forma de trabalho

O procedimento obrigatório de sprints está em `docs/08-processo-sprints.md` e prevalece sobre descrições anteriores incompatíveis. Renato autorizou o ciclo dentro do escopo; não solicitar nova autorização a cada sprint. Todos os agentes técnicos se manifestam na revisão de cada sprint; QA e SegInfo aprovam a mesma versão antes do aceite de produto. Dívida técnica aberta bloqueia novas features.

1. PO define o resultado, prioridade e critérios de aceite; Cursor propõe a execução, riscos e dependências.
2. Especialistas pertinentes elaboram especificação e implementam incrementos pequenos em escopo autorizado. O design antecede a implementação visual quando fizer diferença.
3. Cursor apresenta evidências de testes, custos e limitações; GPT revisa valor e aceite. Não confundir conclusão técnica com lançamento.
4. Se houver divergência, comparar evidência, custo, qualidade e facilidade de reversão. Resolver dentro do mandato; escalar a Renato apenas decisões materiais ou impasses persistentes, com opções e recomendação.

## Comunicação e memória

- Canal `docs/handoff/`, seguindo o protocolo existente e uma interação ativa por vez. Mensagens objetivas: ID, pergunta ou decisão, próximo responsável, evidências e pendências. Distinguir pedido de parecer de autorização de implementação.
- Consultar os documentos canônicos antes de decidir; registrar somente decisões duráveis, mudança de escopo, premissas relevantes, resultados de validação, entregáveis reutilizáveis e bloqueios reais. Evitar atas ou duplicação de mensagens de rotina.
- Usar agentes técnicos para decisão de implementação, não para contornar autorizações. Limitar ações a desenvolvimento e manutenção defensiva, em ambientes próprios/autorizados; não desenvolver exploits, mecanismos de descoberta de vulnerabilidades de terceiros ou fluxos ofensivos autônomos.
- Autonomia para decisões reversíveis dentro do escopo. Aprovação humana para alteração de orçamento, contratação externa, acesso adicional, publicação em produção, mudanças materiais de escopo/preço ou efeitos externos. Sem alterações automáticas na produção de clientes.
- O orquestrador local pode processar handoffs; esta conversa não permanece ativa indefinidamente. Cada execução deve consultar a fonte de verdade, não depender de memória de chat.

## Primeira pauta de coordenação

Fase 0: Cursor apresenta parecer de viabilidade e proposta de sequência de implementação (stack, dependências, limites, estimativa e controles). GPT transforma o parecer em backlog priorizado e critérios de aceite, em paralelo à direção de UX, sem assumir capacidade comprovada. Não iniciar despesas/provisionamento real sem decisão apropriada.
