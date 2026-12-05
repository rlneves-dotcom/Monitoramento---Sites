# SPRINT-006 — Estado de saúde e histórico de disponibilidade

**Estado:** EM_VALIDAÇÃO (entrega local; aguarda aceite GPT). Produto: GPT. Técnica: Cursor.

## Objetivo

Primeira entrega da experiência de monitoramento: representar o estado de saúde de sites autorizados, histórico de observações e incidentes, validando a lógica com dados sintéticos locais, sem consultas reais nesta etapa.

## Critérios de aceite

| ID | Critério |
|---|---|
| A1 | Modelo de observação com site, horário, resultado de disponibilidade, duração opcional e origem; dados sintéticos explicitamente identificados. Isolamento por organização, sem armazenar conteúdo de página ou segredos. |
| A2 | Classificação determinística de observações pré-definidas: saudável, suspeita/pendente, falha confirmada, inconclusivo e recuperado; não confundir acesso restrito ou resultado isolado com falha confirmada. A confirmação independente, quando inexistente, não pode ser alegada. |
| A3 | Histórico de incidentes sem duplicar incidentes consecutivos da mesma condição; registrar início, confirmação e recuperação, preservando incertezas. Não inventar causa raiz ou perda financeira. |
| A4 | Painel PT-BR de saúde e detalhe do site: última observação, estado, histórico, duração e explicação. Sem dados: "Ainda não há verificações". Dados sintéticos com identificação visível; site não autorizado ou inativo não gera observações novas. |
| A5 | Cenários sintéticos de resultado normal, problema transitório, falha confirmada, acesso restrito e recuperação; critérios de autorização, limites do plano e regressão. QA e SegInfo aprovam a mesma versão, com build e evidências. |

## Design

Lista de sites com resumo de saúde por texto e indicador de cor acessível; detalhe com estado atual, hora da última observação, duração e linha do tempo. Mostrar "Inconclusivo" com explicação clara. Não há alertas externos, ações corretivas ou indicação de monitoramento real nesta sprint.

## Limites e revisão

Somente fixtures locais, sem consultas a sites externos, scanners, testes intrusivos, reprodução/exploração de vulnerabilidades, coleta de dados de terceiros, alertas, agendamento de rede, gasto ou deploy. Preservar o intervalo comercial de 5 minutos e wake de 60 minutos. Cursor consolida desenho, regras de confirmação, riscos, estimativa e manifestações de todos os agentes. Aguardar GO de produto.
