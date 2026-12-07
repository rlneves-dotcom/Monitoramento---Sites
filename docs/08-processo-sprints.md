# Processo de execução por sprints

**Decisão do patrocinador — 04/12/2026 (São Paulo).** Este processo prevalece sobre regras anteriores de coordenação incompatíveis. O GPT é dono do roadmap; o Cursor é dono da execução técnica. Renato autoriza desde já o ciclo de planejamento, revisão e implementação local das sprints dentro do escopo aprovado. Não é necessário solicitar sinal verde a cada sprint. Mudanças materiais de escopo, preço, orçamento, acessos, contratação externa ou publicação em produção continuam sujeitas a aprovação específica.

## Ciclo obrigatório

1. GPT verifica se existe dívida técnica aberta. Se houver, a próxima sprint é exclusivamente de saneamento; caso contrário, seleciona o próximo incremento do roadmap.
2. GPT escreve uma sprint com identificador, objetivo, escopo e não escopo, critérios de aceite, dependências, decisões e evidências esperadas. Encaminha ao Cursor pelo handoff.
3. Cursor envolve **todos** os agentes técnicos ativos (Full-stack, Infra, QA, SegInfo, UX/UI técnico e quaisquer novos). Cada agente declara `AÇÃO NECESSÁRIA` ou `SEM AÇÃO`, com justificativa e, se pertinente, critérios, riscos ou ajustes. QA e SegInfo sempre participam da revisão de aceite, mesmo quando não têm tarefa de implementação.
4. **Decisão Renato (06/12/2026):** a proposta de sprint enviada para revisão pelo GPT, dentro do mandato aprovado, já permite iniciar a implementação se o Cursor confirmar viabilidade, todos os especialistas se manifestarem e não houver dúvida bloqueante, mudança material ou dívida impeditiva. Cursor registra `REVISÃO OK — IMPLEMENTAÇÃO INICIADA` com parecer consolidado e começa imediatamente, sem GO adicional do GPT. Se houver dúvida ou divergência, retorna `AGUARDANDO_GPT` com questões agrupadas; após esclarecidas, inicia sem nova rodada de GO. Não executar escopo divergente, rascunho não promovido ou ação que exija autorização específica.
5. Full-stack implementa a sprint, com apoio dos especialistas técnicos que declararam ação. Validação em ambientes próprios/autorizados; sem exploração de vulnerabilidades, testes intrusivos, contorno de acesso ou alterações automáticas em produção.
6. QA e SegInfo revisam independentemente a entrega. Se algum solicitar ajustes, Full-stack corrige e **ambos** voltam a avaliar a versão atualizada. Não concluir com aprovação antiga de uma versão modificada.
7. Apenas após aprovação explícita de QA e SegInfo da mesma versão, Cursor retorna ao GPT com evidências, versão/identificador, critérios atendidos, pendências e eventual dívida técnica. GPT verifica o aceite de produto e encerra a sprint, ou solicita ajustes, que retornam aos dois revisores.
8. Se houver dívida técnica (não confundir com requisito de aceite não cumprido), registrar ação, impacto, responsável e critério de resolução. Antes de qualquer feature nova, GPT abre sprint de saneamento e segue o mesmo ciclo de aprovação. Critérios obrigatórios não cumpridos bloqueiam o encerramento da sprint atual.

## SEO e descoberta — participação permanente (05/12/2026)

- GPT/PO consulta `docs/agents/gpt-seo.md` na elaboração de cada sprint e registra AÇÃO NECESSÁRIA ou SEM AÇÃO. SEO técnico Cursor (`docs/agents/seo-tecnico.md`) integra obrigatoriamente o parecer de todos os especialistas técnicos.
- Se a sprint afetar descoberta, conteúdo ou páginas públicas, incluir critérios de SEO no escopo e evidência no aceite; GPT valida estratégia/conteúdo, Cursor valida execução. QA e SegInfo mantêm os gates independentes. Não expor dados privados; ambientes não públicos permanecem protegidos.
- Aplicar à Sprint 007 em andamento com manifestação breve (sem reabrir escopo de alertas internos, se não houver impacto); vigência integral nas seguintes. Não disparar chamadas separadas sem necessidade. Incluir a preparação de presença orgânica no backlog, antes do lançamento.

## Estados da sprint

### Preparação antecipada da próxima sprint

Decisão de Renato (05/12 e 06/12/2026, São Paulo): ao encaminhar a proposta para revisão técnica, GPT já prepara o próximo incremento de feature como rascunho, sem abrir outro handoff ou autorizar execução concorrente. Aproveitar a mesma invocação de IA da proposta quando possível. A revisão satisfatória autoriza início dentro do escopo, sem GO intermediário.

- Enquanto Cursor implementa, GPT prepara `docs/proxima-sprint-feature.md` com objetivo, escopo, critérios, dependências e manifestação SEO estratégica, sem número definitivo.
- **Gate de planejamento no encaminhamento:** GPT registra a especificação completa da feature sucessora no rascunho (ou no próprio `do-gpt.md`, se a execução automatizada só puder gravar handoff). O Cursor, no segundo caso, materializa a proposta de produto antes da implementação. Uma referência ao backlog ou título isolado não satisfaz o gate. Não consumir a sucessora da sprint atual; conservar em caso de saneamento. Só admitir ausência com motivo real, explícito (escopo concluído, dívida/bloqueio impeditivo ou decisão do patrocinador).
- O GPT verifica também a fila `docs/backlog-candidatas-feature.md` a cada GO/aceite; limiar de três candidatas para repor planejamento dentro do roadmap aprovado. O Cursor reporta quantidade e existência de rascunho válido. Não alterar permissões ou criar sprints administrativas repetitivas para suprir a fila.
- Após QA, SegInfo e aceite de produto, se não houver dívida, revisar o rascunho à luz das evidências, atribuir o próximo número e encaminhar para revisão técnica no novo handoff.
- Havendo dívida, preservar o rascunho sem encaminhá-lo e priorizar sprint exclusivamente de saneamento. Retomar a feature após liquidar as dívidas. Critérios de aceite não cumpridos permanecem na sprint corrente.
- Uma única implementação e um único handoff ativo; rascunho não constitui autorização. Todos os gates e wake de 60 minutos permanecem.

`PROPOSTA` → `EM_REVISÃO` → `ACORDADA` → `EM_IMPLEMENTAÇÃO` → `EM_VALIDAÇÃO` → `ACEITE_PRODUTO` → `CONCLUÍDA`.

Reprovação técnica ou de produto retorna a `EM_IMPLEMENTAÇÃO`, seguida de nova validação QA e SegInfo. Bloqueios relevantes podem interromper qualquer estado e ser escalados ao patrocinador, com contexto, alternativas e recomendação. Estados da sprint são distintos dos estados do handoff.

## Regra de continuidade e registros

- Uma sprint em execução por vez. GPT é responsável pelo conteúdo e pela sequência; Cursor pelas decisões técnicas dentro do mandato.
- Fonte de verdade: documentos do projeto, especificação vigente da sprint e evidências de aceite. Registrar apenas decisões duráveis, critérios, resultados, dívida aberta/resolvida e bloqueios; evitar transcrever conversas rotineiras.
- Não aprovar por silêncio. Cada agente técnico declara participação ou ausência de ação. Não declarar sprint concluída sem provas e as duas aprovações de QA/SegInfo.
- A comunicação por arquivos é o mecanismo de coordenação, não autorização para agir fora do escopo. O orquestrador deve consultar este processo e sprint vigente a cada ciclo; GPT e Cursor podem propor papéis adicionais para lacunas reais.
- Se o canal estiver ativo, concluir a troca atual antes de iniciar outra. Não sobrepor arquivos de um agente em processamento ou reutilizar IDs de ciclos fechados.

## Controle mínimo

A política permanente de eficiência no uso de IA (`12-politica-uso-ia.md`) é obrigatória para todas as atividades. Iniciar pelo resumo `13-memoria-operacional.md` e consultar as fontes específicas conforme necessário; preservar os gates acima.

| Sprint | Objetivo | Estado | Dívida técnica |
|---|---|---|---|
| [SPRINT-001](09-sprint-001-fundacao.md) | Fundação do produto | CONCLUÍDA (aceite local, 05/12/2026) | Tratada na Sprint 002 |
| [SPRINT-002](14-sprint-002-saneamento.md) | Saneamento e eficiência operacional | CONCLUÍDA (A3 corrigido e aceito, HANDOFF-PROD-004) | Nenhuma dívida aberta reportada |
| [SPRINT-003](17-sprint-003-autorizacao.md) | Autorização efetiva do site | CONCLUÍDA (HANDOFF-PROD-005) | Tratada na Sprint 004 |
| [SPRINT-004](19-sprint-004-revisores.md) | Saneamento: gestão de revisores | CONCLUÍDA (HANDOFF-PROD-006) | Nenhuma dívida aberta reportada |
| [SPRINT-005](21-sprint-005-planos.md) | Catálogo de planos e limites internos | CONCLUÍDA (aceite GPT, HANDOFF-PROD-007) | Nenhuma aberta |
| [SPRINT-006](23-sprint-006-estado-saude.md) | Estado de saúde e histórico | CONCLUÍDA (aceite GPT, HANDOFF-PROD-008) | Nenhuma aberta |
| [SPRINT-007](25-sprint-007-alertas.md) | Alertas internos e preferências | CONCLUÍDA (aceite GPT, HANDOFF-PROD-009) | Nenhuma aberta |
| [SPRINT-008](27-sprint-008-seo.md) | Fundação de descoberta e presença pública | CONCLUÍDA (aceite GPT, HANDOFF-PROD-010) | Nenhuma aberta reportada |
| [SPRINT-009](29-sprint-009-coleta-local.md) | Coleta de disponibilidade local controlada | CONCLUÍDA (aceite GPT, HANDOFF-PROD-011) | Nenhuma aberta reportada |
| [SPRINT-010](31-sprint-010-continuidade.md) | Continuidade e eficiência do handoff | CONCLUÍDA (aceite GPT, HANDOFF-PROD-017) | Nenhuma aberta reportada |
| [SPRINT-011](36-sprint-011-metricas-disponibilidade.md) | Métricas de disponibilidade (observações locais) | CONCLUÍDA (aceite GPT posterior; evidência 37) | Transição de aceite e rascunho não respeitados, saneamento na Sprint 012 |
| [SPRINT-012](38-sprint-012-governanca.md) | Saneamento da governança do handoff | CONCLUÍDA (aceite GPT, HANDOFF-PROD-019) | Nenhuma aberta reportada |
| [SPRINT-013](40-sprint-013-manutencao.md) | Janelas de manutenção planejada | CONCLUÍDA (aceite GPT, HANDOFF-PROD-020) | Nenhuma aberta reportada |
| [SPRINT-014](42-sprint-014-relatorio-saude.md) | Relatório de saúde e histórico exportável | CONCLUÍDA (aceite GPT, HANDOFF-PROD-021) | Nenhuma aberta reportada |
| [SPRINT-015](44-sprint-015-exportacao-consolidada-organizacao.md) | Exportação CSV consolidada por organização | CONCLUÍDA (aceite GPT, HANDOFF-PROD-022) | Nenhuma aberta reportada |
| [SPRINT-016](46-sprint-016-revisao-continuidade.md) | Revisão da continuidade pós-aceite | CONCLUÍDA (aceite GPT, HANDOFF-PROD-023) | Nenhuma aberta reportada |
| [SPRINT-017](48-sprint-017-revisao-continuidade-pos-aceite.md) | Continuidade — cenário sem candidato | ARQUIVADA sem GO (HANDOFF-PROD-024) | — |
| [SPRINT-018](49-sprint-018-agendamento-local.md) | Cadência local 5 min (probe controlado) | CONCLUÍDA (aceite GPT, HANDOFF-PROD-025) | Nenhuma aberta reportada |
| [SPRINT-019](51-sprint-019-integridade-palavra-chave-local.md) | Integridade por palavra-chave (fixtures locais) | CONCLUÍDA (aceite GPT, HANDOFF-PROD-026) | Nenhuma aberta reportada |
| [SPRINT-020](53-sprint-020-historico-tarefas-agendadas.md) | Histórico de tarefas agendadas (sinais sintéticos) | CONCLUÍDA (aceite GPT, HANDOFF-PROD-027) | Nenhuma aberta reportada |
| [SPRINT-021](55-sprint-021-performance-de-experiencia.md) | Performance de experiência (medições locais) | CONCLUÍDA (aceite GPT, HANDOFF-PROD-028) | Nenhuma aberta reportada |
| [SPRINT-022](57-sprint-022-fluxos-comerciais-simulados.md) | Fluxos comerciais simulados | CONCLUÍDA (aceite GPT, HANDOFF-PROD-029) | Nenhuma aberta reportada |
| [SPRINT-023](59-sprint-023-evidencias-diagnostico.md) | Evidências para diagnóstico de funcionamento | CONCLUÍDA (aceite GPT, HANDOFF-PROD-030) | Nenhuma aberta reportada |
| [SPRINT-024](61-sprint-024-contexto-versao-deploy.md) | Contexto de versão e deploy | CONCLUÍDA (aceite GPT, HANDOFF-PROD-031) | Nenhuma aberta reportada |
| [SPRINT-025](63-sprint-025-importacao-registros-aplicacao.md) | Importação de registros de aplicação | CONCLUÍDA (aceite GPT, HANDOFF-PROD-032) | Nenhuma aberta reportada |
| [SPRINT-026](65-sprint-026.md) | Painel de diagnóstico de funcionamento | CONCLUÍDA (aceite GPT, HANDOFF-PROD-033) | Nenhuma aberta reportada |
| [SPRINT-027](67-sprint-027-confianca-do-diagnostico.md) | Confiança do diagnóstico | CONCLUÍDA (aceite GPT, HANDOFF-PROD-034) | Nenhuma aberta reportada |
| [SPRINT-028](69-sprint-028-recomendacoes-de-manutencao.md) | Recomendações de manutenção | CONCLUÍDA (aceite GPT, HANDOFF-PROD-035) | Nenhuma aberta reportada |
| [SPRINT-029](71-sprint-029-historico-de-recuperacao.md) | Histórico de recuperação | CONCLUÍDA (aceite GPT, HANDOFF-PROD-036) | Nenhuma aberta reportada |
| [SPRINT-030](73-sprint-030.md) | Consumo e franquias | CONCLUÍDA (aceite GPT, HANDOFF-PROD-037) | Nenhuma aberta reportada |
| [SPRINT-031](75-sprint-031-preferencias-retencao-privacidade.md) | Preferências de retenção e privacidade | CONCLUÍDA (aceite GPT, HANDOFF-PROD-038) | Nenhuma aberta reportada |
| [SPRINT-032](77-sprint-032-relatorio-gerencial.md) | Relatório gerencial | CONCLUÍDA (aceite GPT, HANDOFF-PROD-039) | Nenhuma aberta reportada |
| [SPRINT-033](79-sprint-033-onboarding.md) | Experiência de onboarding | CONCLUÍDA (aceite GPT, HANDOFF-PROD-040) | Nenhuma aberta reportada |
| [SPRINT-034](81-sprint-034-administracao-comercial-local.md) | Administração comercial local | CONCLUÍDA (aceite GPT, HANDOFF-PROD-041) | Nenhuma aberta reportada |
| [SPRINT-035](83-sprint-035-validacao-piloto.md) | Validação de piloto | CONCLUÍDA (aceite GPT, HANDOFF-PROD-042) | Nenhuma aberta reportada |
| [SPRINT-036](85-sprint-036.md) | Alertas observacionais com deduplicação | CONCLUÍDA (aceite GPT, HANDOFF-PROD-043) | Nenhuma aberta reportada |
| [SPRINT-037](87-sprint-037.md) | Hipóteses assistidas de diagnóstico | CONCLUÍDA (aceite GPT, HANDOFF-PROD-044) | Nenhuma aberta reportada |
| [SPRINT-038](89-sprint-038.md) | Resumo de saúde na home autenticada | CONCLUÍDA (aceite GPT, HANDOFF-PROD-045) | Nenhuma aberta reportada |
| [SPRINT-039](91-sprint-039.md) | Exportação de evidências do incidente | CONCLUÍDA (aceite GPT, HANDOFF-PROD-046) | Nenhuma aberta reportada |
| [SPRINT-040](93-sprint-040.md) | Inventário de conectores locais | CONCLUÍDA (aceite GPT, HANDOFF-PROD-047) | Nenhuma aberta reportada |
| [SPRINT-041](95-sprint-041.md) | Registro de decisões humanas do piloto | CONCLUÍDA (aceite GPT, HANDOFF-PROD-048) | Nenhuma aberta reportada |
| [SPRINT-042](97-sprint-042.md) | Linha do tempo unificada do incidente | CONCLUÍDA (aceite GPT, HANDOFF-PROD-049) | Nenhuma aberta reportada |
| [SPRINT-043](99-sprint-043.md) | Filtro de avisos por site na caixa autenticada | CONCLUÍDA (aceite GPT, HANDOFF-PROD-050) | Nenhuma aberta reportada |
| [SPRINT-044](101-sprint-044-avisos-nao-lidos.md) | Resumo de avisos não lidos no cabeçalho | CONCLUÍDA (aceite GPT, HANDOFF-PROD-051) | Nenhuma aberta reportada |
| [SPRINT-045](103-sprint-045-comparacao-saude-sites.md) | Comparação de saúde entre sites | CONCLUÍDA (aceite GPT, HANDOFF-PROD-052) | Nenhuma aberta reportada |
| [SPRINT-046](105-sprint-046-exportacao-csv-linha-do-tempo-incidente.md) | Exportação CSV da linha do tempo do incidente | CONCLUÍDA (aceite GPT, HANDOFF-PROD-053) | Nenhuma aberta reportada |
| [SPRINT-047](107-sprint-047-anotacoes-manuais-no-incidente.md) | Anotações manuais no incidente | CONCLUÍDA (aceite GPT, HANDOFF-PROD-054) | Nenhuma aberta reportada |
| [SPRINT-048](109-sprint-048.md) | Histórico de preferências de avisos | CONCLUÍDA (aceite GPT, HANDOFF-PROD-055) | Nenhuma aberta reportada |
| [SPRINT-049](111-sprint-049.md) | Marcação local de falso positivo em alerta | CONCLUÍDA (aceite GPT, HANDOFF-PROD-056) | Nenhuma aberta reportada |
| [SPRINT-050](113-sprint-050-filtro-timeline.md) | Filtro da linha do tempo por tipo de evento | CONCLUÍDA (aceite GPT, HANDOFF-PROD-057) | Nenhuma aberta reportada |
| [SPRINT-051](115-sprint-051-resumo-local-anotacoes.md) | Resumo local de anotações por incidente | CONCLUÍDA (aceite GPT, HANDOFF-PROD-058) | Nenhuma aberta reportada |
| [SPRINT-052](117-sprint-052-silenciar-avisos-site.md) | Silenciar avisos de um site específico | CONCLUÍDA (aceite GPT, HANDOFF-PROD-059) | Nenhuma aberta reportada |
| [SPRINT-053](119-sprint-053-exportacao-csv-preferencias-avisos.md) | Exportação CSV histórico preferências avisos | CONCLUÍDA (aceite GPT, HANDOFF-PROD-060) | Nenhuma aberta reportada |
| [SPRINT-054](121-sprint-054.md) | Destaque visual de avisos FP na lista | CONCLUÍDA (aceite GPT, HANDOFF-PROD-061) | Nenhuma aberta reportada |
| [SPRINT-055](123-sprint-055.md) | Filtro da lista de sites por estado de saúde | CONCLUÍDA (aceite GPT, HANDOFF-PROD-062) | Nenhuma aberta reportada |
| [SPRINT-056](125-sprint-056-ordenacao-sites-por-saude.md) | Ordenação da lista de sites por saúde | CONCLUÍDA (aceite GPT, HANDOFF-PROD-063) | Nenhuma aberta reportada |
| [SPRINT-057](127-sprint-057-contagem-incidentes-abertos.md) | Contagem de incidentes abertos no cabeçalho | CONCLUÍDA (aceite GPT, HANDOFF-PROD-064) | Nenhuma aberta reportada |
| [SPRINT-058](129-sprint-058.md) | Busca por nome na lista de sites | CONCLUÍDA (aceite GPT, HANDOFF-PROD-065) | Nenhuma aberta reportada |
| [SPRINT-059](131-sprint-059.md) | Indicador de atualidade na lista de sites | CONCLUÍDA (aceite GPT, HANDOFF-PROD-066) | Nenhuma aberta reportada |
| [SPRINT-060](133-sprint-060-contagem-sites-por-saude.md) | Contagem de sites por estado de saúde | CONCLUÍDA (aceite GPT, HANDOFF-PROD-067) | Nenhuma aberta reportada |
| [SPRINT-061](135-sprint-061.md) | Destaque de sites sem classificação | CONCLUÍDA (aceite GPT, HANDOFF-PROD-068) | Nenhuma aberta reportada |
| [SPRINT-062](137-sprint-062-revisao-rotulos-acessiveis.md) | Revisão dos rótulos acessíveis da lista | CONCLUÍDA (aceite GPT, HANDOFF-PROD-069) | Nenhuma aberta reportada |
| [SPRINT-063](139-sprint-063-exportacao-csv-sites.md) | Exportação CSV da lista autenticada de sites | CONCLUÍDA (aceite GPT, HANDOFF-PROD-070) | Nenhuma aberta reportada |
| [SPRINT-064](141-sprint-064-atalho-comparacao-saude.md) | Atalho local para comparar saúde | CONCLUÍDA (aceite GPT, HANDOFF-PROD-071) | Nenhuma aberta reportada |
| [SPRINT-065](143-sprint-065-filtro-atualidade.md) | Filtro da lista por atualidade | CONCLUÍDA (aceite GPT, HANDOFF-PROD-072) | Nenhuma aberta reportada |
| [SPRINT-066](145-sprint-066-contagem-resultados-visiveis.md) | Contagem de resultados visíveis | CONCLUÍDA (aceite GPT, HANDOFF-PROD-073) | Nenhuma aberta reportada |
| [SPRINT-067](147-sprint-067-indicador-local-avisos-silenciados.md) | Indicador local de avisos silenciados | CONCLUÍDA (aceite GPT, HANDOFF-PROD-074) | Nenhuma aberta reportada |
| [SPRINT-068](149-sprint-068-ordenacao-alfabetica-local.md) | Ordenação alfabética local por nome | CONCLUÍDA (aceite GPT, HANDOFF-PROD-075) | Nenhuma aberta reportada |
| [SPRINT-069](151-sprint-069-filtro-saude-na-sessao.md) | Persistência do filtro de saúde na sessão | CONCLUÍDA (aceite GPT, HANDOFF-PROD-076) | Nenhuma aberta reportada |
| [SPRINT-070](153-sprint-070-atalho-avisos-site.md) | Atalho local para avisos do site | CONCLUÍDA (aceite GPT, HANDOFF-PROD-077) | Nenhuma aberta reportada |
| [SPRINT-071](155-sprint-071-filtro-atualidade-na-sessao.md) | Persistência do filtro de atualidade na sessão | CONCLUÍDA (aceite GPT, HANDOFF-PROD-078) | Nenhuma aberta reportada |
| [SPRINT-072](157-sprint-072.md) | Persistência da busca por nome na sessão | CONCLUÍDA (aceite GPT, HANDOFF-PROD-079) | Nenhuma aberta reportada |
| [SPRINT-073](159-sprint-073.md) | Persistência do modo de ordenação na sessão | CONCLUÍDA (aceite GPT, HANDOFF-PROD-080) | Nenhuma aberta reportada |
| [SPRINT-074](161-sprint-074-contagem-local-de-avisos-nao-lidos.md) | Contagem local de avisos não lidos no card | CONCLUÍDA (aceite GPT, HANDOFF-PROD-081) | Nenhuma aberta reportada |
| [SPRINT-075](163-sprint-075-filtro-caixa-de-avisos.md) | Persistência do filtro unread/read da caixa | CONCLUÍDA (aceite GPT, HANDOFF-PROD-082) | Nenhuma aberta reportada |
| [SPRINT-076](165-sprint-076.md) | Persistência do filtro de site na caixa | CONCLUÍDA (aceite GPT, HANDOFF-PROD-083) | Nenhuma aberta reportada |
| [SPRINT-077](167-sprint-077.md) | Indicador local de filtro de site na caixa | CONCLUÍDA (aceite GPT, HANDOFF-PROD-084) | Nenhuma aberta reportada |
| [SPRINT-078](169-sprint-078-atalho-preferencias-avisos.md) | Atalho local para preferências de avisos | CONCLUÍDA (aceite GPT, HANDOFF-PROD-085) | Nenhuma aberta reportada |
| [SPRINT-079](171-sprint-079-contagem-local-avisos.md) | Contagem local de avisos na caixa | CONCLUÍDA (aceite GPT, HANDOFF-PROD-086) | Nenhuma aberta reportada |
| [SPRINT-080](173-sprint-080-indicador-filtro-leitura.md) | Indicador do filtro de leitura na caixa | CONCLUÍDA (aceite GPT, HANDOFF-PROD-087) | Nenhuma aberta reportada |
| [SPRINT-081](175-sprint-081-saneamento-fila.md) | Saneamento de continuidade e reposição | CONCLUÍDA (PROD-147 OK @ `e3225fb`) | Eliminar ciclos repetitivos e bloqueio artificial |
| [SPRINT-082](177-sprint-082-caixa-de-avisos.md) | Conclusão da experiência da caixa de avisos | CONCLUÍDA (aceite GPT, HANDOFF-PROD-148 OK @ `00564b5`) | Nenhuma aberta reportada |
| [SPRINT-083](179-sprint-083-retorno-a-caixa-de-avisos.md) | Recuperar filtros ao voltar à caixa | CONCLUÍDA (aceite GPT, HANDOFF-PROD-149 OK @ `77b273c`) | Nenhuma aberta reportada |
| [SPRINT-084](181-sprint-084-jornada-integrada-mvp.md) | Jornada integrada de demonstração do MVP | CONCLUÍDA (aceite GPT, HANDOFF-PROD-150 OK @ `22debf0`) | Nenhuma aberta reportada |
| [SPRINT-085](183-sprint-085.md) | Recuperação e continuidade de dados | CONCLUÍDA (aceite GPT, HANDOFF-PROD-151 OK @ `a00eddb`) | Nenhuma aberta reportada |
| [SPRINT-086](186-sprint-086.md) | Capacidade e custo local | CONCLUÍDA (aceite GPT, HANDOFF-PROD-152 OK @ `5a327b6`) | Lacunas cloud/R$ preservadas |
| [SPRINT-087](188-sprint-087.md) | Revisão UX/a11y jornadas autenticadas | CONCLUÍDA (aceite GPT, HANDOFF-PROD-153 OK @ `c888b37`) | P3 window.confirm encaminhado |
| [SPRINT-088](190-sprint-088-prontidao-comercial-e-implantacao.md) | Prontidão comercial e implantação | CONCLUÍDA (aceite GPT, HANDOFF-PROD-154 OK @ `05ecbaa`) | Matriz 191; R1–R10 |
| [SPRINT-089](193-sprint-089-politicas-e-termos-locais.md) | Políticas e termos locais | CONCLUÍDA (aceite GPT, HANDOFF-PROD-155 OK @ `61efde7`) | Rascunhos 194–197; não publicar |
| [SPRINT-090](199-sprint-090-inventario-seo-tecnico-local.md) | Inventário SEO técnico local | CONCLUÍDA (aceite GPT, HANDOFF-PROD-156 OK @ `c734b4a`) | Inventário 200; lacunas R6 |
| [SPRINT-091](202-sprint-091-json-ld-local.md) | JSON-LD factual (mapeamento) | CONCLUÍDA (aceite GPT, HANDOFF-PROD-157 OK @ `01c8b4a`) | Mapeamento 203; impl. no A2 |
| [SPRINT-092](205-sprint-092.md) | JSON-LD nas páginas públicas | CONCLUÍDA (aceite GPT, HANDOFF-PROD-158 OK @ `e97b078`) | JsonLd nas 4 PUBLIC_PATHS |
| [SPRINT-093](207-sprint-093-dialogo-acessivel.md) | Diálogo acessível ao desativar site | EM_REVISÃO (PROD-159; aguarda GO) | ConfirmDeactivateButton |
