# Memória operacional — Monitoramento - Sites

Atualizada em 06/12/2026. Resumo de entrada; documentos vinculados são a fonte de verdade.

- Sprint 001 concluída: fundação local, entrega `bd223ae`, QA/SegInfo e aceite GPT aprovados. Evidência: `11-evidencia-sprint-001.md`.
- Sprint 002 concluída (aceite GPT 05/12/2026; A3 reaberto/aceito em HANDOFF-PROD-004): `16-evidencia-sprint-002.md` (A1–A6), branch `cursor/sprint-002-saneamento-c931`. Prisma 6.x. HANDOFF-PROD-003/004 = OK. Sem features novas; sem gasto/deploy.
- Produto: SaaS independente, monitoramento autorizado de disponibilidade e integridade, intervalo padrão de 5 minutos, diagnóstico com confiança e proposta de correção. Fluxos comerciais e performance externa no escopo planejado; observabilidade completa futura. Ver `01-produto.md` e `05-roadmap.md`.
- Preços e infraestrutura: consultar `02-planos-e-financas.md`, `03-arquitetura.md` e `06-dimensionamento-infraestrutura.md` apenas se afetados. Sem gasto externo, mudança comercial ou implantação pública sem aprovação de Renato.
- Coordenação: processo `08-processo-sprints.md`, canal `handoff/README.md`, economia `12-politica-uso-ia.md`. GPT é dono do roadmap; Cursor da implementação. QA e SegInfo sempre aprovam a mesma versão.
- Handoff: lock + fingerprint por turno (A3) aceitos; HANDOFF-PROD-004 OK. Preservar configuração de 60 minutos do wake periódico.
- Sprint 003 concluída (aceite GPT 05/12/2026, HANDOFF-PROD-005 OK): `18-evidencia-sprint-003.md`, branch `cursor/sprint-003-autorizacao-c931`.
- Sprint 004 concluída (aceite GPT 05/12/2026, HANDOFF-PROD-006 OK): gestão de revisores — `20-evidencia-sprint-004.md`, branch `cursor/sprint-004-revisores-c931`. Sem rede/deploy/gasto.
- Sprint 005 concluída (aceite GPT 05/12/2026, HANDOFF-PROD-007 OK): `22-evidencia-sprint-005.md`, branch `cursor/sprint-005-planos-c931`. Vitest 44/44; build OK. Sem rede/deploy/gasto.
- Sprint 006 concluída (aceite GPT 05/12/2026, HANDOFF-PROD-008 OK): `24-evidencia-sprint-006.md`, branch `cursor/sprint-006-saude-c931`. Vitest 48/48; build OK. Sem rede/deploy/gasto.
- Sprint 007 concluída (aceite GPT 05/12/2026, HANDOFF-PROD-009 OK): `26-evidencia-sprint-007.md`, branch `cursor/sprint-007-alertas-c931`. Vitest 51/51; build OK. Sem rede/deploy/gasto. Sem impacto público (SEO técnico).
- Sprint 008 concluída (HANDOFF-PROD-010 OK): `28-evidencia-sprint-008.md`, 58/58 testes, SEO estratégico/técnico, QA e SegInfo aprovados. Sem publicação.
- Sprint 009 concluída (HANDOFF-PROD-011 OK): `30-evidencia-sprint-009.md`; 74/74 testes.
- Sprint 010–016 concluídas; 017 arquivada (PROD-024). SPRINT-018–080 OK (PROD-025–087). SPRINT-080 CONCLUÍDA (PROD-087 OK @ `e4ccacb`, docs 173/174): indicador filtro de leitura. HANDOFF-PROD-088–145 = **OK administrativo** (loop A1). HANDOFF-PROD-146 = **ERRO administrativo**. **SPRINT-081 CONCLUÍDA** (PROD-147 OK @ `e3225fb19b332ba764e7e1042f01ccbbdf3991b7`). **SPRINT-082 CONCLUÍDA** (PROD-148 OK @ `00564b5b212a51948527ddd4ce31409a7fe74e03`, docs 177/178). **SPRINT-083 ENTREGUE** (PROD-149 AGUARDANDO_GPT @ `77b273c1212ababa4a5d1ec58fa227d767b993fb`, docs 179/180): retorno à caixa com filtros. Fila **6**; rascunho A2 (jornada MVP) elegível.
- Preparação antecipada: a cada GO, GPT prepara `proxima-sprint-feature.md`; se houver dívida, o rascunho aguarda saneamento. Uma única sprint em execução; ver `08-processo-sprints.md`.
- Decisão Renato (06/12/2026): eliminar GO intermediário. Proposta enviada para revisão autoriza execução local somente após manifestações de todos os especialistas e ausência de dúvida bloqueante. Cursor comunica início sem exigir resposta; dúvidas retornam ao GPT, aceite final QA/SegInfo + GPT permanece. Preparar sucessora já no encaminhamento; refs `08-processo-sprints.md`, `handoff/README.md`, `handoff/checklist-cursor.md`.
- Diretriz permanente: SEO/descoberta em Google, buscadores e IA desde a concepção. GPT estratégico `agents/gpt-seo.md`, Cursor técnico `agents/seo-tecnico.md`; manifestação por sprint e aceite quando aplicável. Comunicar ao Cursor no próximo handoff disponível; sem alterar wake 60 min.
