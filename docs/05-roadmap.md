# Roadmap e validação do MVP

## Sequência proposta

| Fase | Entregas | Critério de conclusão |
|---|---|---|
| 0 — Especificação | Limites dos planos, modelo de dados, stack e desenho da experiência | Requisitos e critérios de aceite aprovados |
| 1 — Fundação | Cadastro, autenticação, autorização, gerenciamento de sites e assinaturas | Isolamento de clientes e limites verificados |
| 2 — Monitoramento | Disponibilidade, integridade, confirmação independente, painel e alertas | Casos controlados classificados corretamente |
| 3 — Diagnóstico | Integrações de leitura com GitHub e fontes autorizadas de logs/deploy | Evidências, hipóteses e confiança exibidas claramente |
| 4 — Manutenção assistida | Recomendações de manutenção para defeitos de funcionamento, revisão humana e acompanhamento da recuperação | Propostas avaliadas em ambientes de teste autorizados |
| 5 — Comercialização | Medição de consumo, cobrança, atendimento e pilotos | Custos, capacidade, experiência e termos de serviço validados |

Sequência indicativa; prazo, esforço e tecnologia final ainda não aprovados. Nenhum recurso foi considerado implementado nesta documentação.

O GPT administra o roadmap e a ordem das sprints conforme `08-processo-sprints.md`. A primeira proposta é `09-sprint-001-fundacao.md`. Dívida técnica impede iniciar sprint de novas funcionalidades. QA e SegInfo são gates obrigatórios de cada entrega.

## Critérios de aceite essenciais

- Validar fluxos comerciais configurados em ambientes próprios ou autorizados, com resultados por etapa e sem transações reais; medir custo, duração e frequência antes de definir franquias.

- Em ambientes próprios de teste, reconhecer falhas de disponibilidade, links quebrados, erros visíveis e páginas em branco.
- Não classificar como falha técnica estética antiga, redirecionamento válido, páginas privadas esperadas ou bloqueio de acesso não conclusivo.
- Registrar horário, estado, evidência apropriada e impacto provável de cada incidente; deduplicar alertas e registrar recuperação.
- Não acessar recursos fora do escopo autorizado; respeitar controles de acesso e limites operacionais.
- Associar código e logs à versão de produção quando houver metadados suficientes; indicar incerteza quando não houver.
- Não alterar produção automaticamente. Revisão humana e autorização são obrigatórias para qualquer mudança.
- Validar limites de assinatura, separação de clientes, revogação de permissões, minimização e exclusão de dados.
- Medir custo e latência das verificações e investigações antes de prometer quantidades comerciais.

## Métricas do piloto

| Métrica | Objetivo |
|---|---|
| Falsos positivos | Medir proporção de alertas incorretos em amostra validada |
| Casos inconclusivos | Quantificar motivos e cobertura real |
| Tempo de detecção e confirmação | Avaliar experiência e SLA futuro |
| Precisão do diagnóstico | Comparar recomendações com avaliação humana |
| Custo por verificação | Validar R$ 0,00002 técnico e R$ 0,0025 em navegador |
| Custo médio e percentis por investigação | Validar referência R$ 2,00 e casos complexos |
| Capacidade de infraestrutura | Medir CPU, RAM, fila, latência e armazenamento |
| Utilização por plano | Aferir franquia real de sites e diagnósticos |
| Conversão Free → pago e cancelamento | Medir eficácia comercial |
| Margem de contribuição e resultado | Acompanhar unit economics e meta líquida de 60% |

## Decisões pendentes antes do lançamento

- Nome comercial do produto independente, ainda a definir.
- Stack definitiva, fila e estratégia de recuperação de backups.
- Frequência e quantidade de páginas por plano; limites específicos de Free, retenção, alertas e política de excedentes.
- Fontes de logs que estarão efetivamente disponíveis no primeiro release; validar escopos, planos e custos do cliente.
- Estratégia de cobrança, regime tributário e meios de pagamento; validar provisão de 10%.
- Políticas de privacidade, consentimento, tratamento de dados, termos de uso, suporte e limites de responsabilidade.
- Capacidade real de Hetzner + Cloudflare e momento para adicionar DigitalOcean ou ampliar servidores.
- Modelo de teste de fluxos críticos autorizados e recursos que exigem configuração pelo cliente.
- Metas comerciais iniciais, canal de aquisição, pilotos com agências e orçamento de marketing.
- Atualizar benchmark do Sentry em razão da mudança prevista para 08/12/2026.

## Registro de decisões

| Data | Decisão | Status |
|---|---|---|
| 03/12/2026 | Monitoramento de disponibilidade, integridade e diagnóstico assistido | Aprovado |
| 03/12/2026 | Hetzner + Cloudflare, DigitalOcean futuro e camada modular | Aprovado |
| 03/12/2026 | Precificação agressiva com franquias limitadas | Aprovado |
| 03/12/2026 | R$ 105 fixos e R$ 2/investigação como premissas | A validar |
| 03/12/2026 | Meta de margem líquida de 60% | Aprovado como objetivo |
| 03/12/2026 | Monitoramento de fluxos comerciais no escopo do produto | Aprovado; limites comerciais a validar |
| 03/12/2026 | Performance externa no escopo do produto | Aprovado; métricas, frequência e limites a validar |
| 03/12/2026 | Frequência de disponibilidade de 5 minutos; não antecipar 1 minuto | Aprovado; reavaliar na expansão para mercados críticos |
