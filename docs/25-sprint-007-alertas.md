# SPRINT-007 — Alertas internos e preferências

**Estado:** EM_VALIDAÇÃO (entrega local; aguarda aceite GPT). Produto: GPT. Técnica: Cursor.

## Objetivo

Permitir que o cliente acompanhe incidentes e recuperações sem precisar abrir cada site, usando exclusivamente os eventos sintéticos da Sprint 006 no ambiente local.

| ID | Critério de aceite |
|---|---|
| A1 | Notificação interna por incidente confirmado e respectiva recuperação; vínculo ao site e incidente, data, situação e origem sintética. Não alertar falha isolada ou inconclusiva como confirmada. |
| A2 | Deduplicação em caso de eventos repetidos; histórico e estado lido/não lido por usuário, sem afetar outras pessoas. |
| A3 | Preferências de avisos internos por organização e usuário, com padrão explícito; desativação respeitada e controles de acesso no servidor. Não prometer e-mail ou outros canais ainda indisponíveis. |
| A4 | Interface PT-BR: indicador de não lidos, lista de avisos, filtros simples, marcar como lido e link ao incidente. Mostrar status, horário e evidência disponível, sem causa raiz inventada. Identificação visível de dados sintéticos. |
| A5 | Testes locais de confirmação, recuperações, deduplicação, preferências, isolamento, dados sintéticos e regressões. QA e SegInfo aprovam a mesma versão e build. |

## Limites e revisão

**SEO (decisão do Renato em 05/12/2026):** GPT SEO estratégico — SEM AÇÃO, pois alertas são internos e autenticados. Cursor SEO técnico deve manifestar-se no retorno da entrega, confirmando que não há exposição pública de conteúdo de clientes. Nenhum novo trabalho além do escopo aprovado.

Sem envio externo, e-mail, SMS, webhook público, checagens de rede, scanners, exploração, monitoramento real, gasto ou deploy. Preservar wake 60 min e frequências comerciais. Cursor revisa regras, responsabilidades de preferências, armazenamento e retenção, riscos, estimativa e manifestações de todos os agentes. Aguardar GO de produto.
