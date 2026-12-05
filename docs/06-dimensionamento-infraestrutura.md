# Dimensionamento de infraestrutura — parecer técnico solicitado

**Data-base:** 03/12/2026. **Estado:** proposta para validação do time técnico, não capacidade comprovada nem compromisso comercial.

## 1. Objetivo da avaliação

Confirmar ou contestar a arquitetura Hetzner + Cloudflare para o lançamento do SaaS e definir os limites operacionais, custos efetivos e gatilhos de expansão para um serviço de disponibilidade, integridade de páginas, performance externa, fluxos comerciais autorizados e diagnóstico assistido de defeitos de funcionamento. Não dimensionar observabilidade completa própria nesta fase. A prospecção interna é local e não integra essa carga de produção.

Documentos de referência: [produto](01-produto.md), [planos e finanças](02-planos-e-financas.md), [arquitetura](03-arquitetura.md) e [roadmap](05-roadmap.md).

## 2. Arquitetura proposta e responsabilidades

| Componente | Proposta | O que validar |
|---|---|---|
| Hetzner CX23 | 2 vCPU, 4 GB RAM, IPv4; região europeia | Backend, PostgreSQL, agendamento e processamento inicial; limites de CPU, RAM, disco, rede e latência |
| Cloudflare Workers pago | Confirmação independente de disponibilidade | Franquia, custo, localização e limitações de diagnóstico |
| Cloudflare Browser Run | Renderização, performance externa e jornadas autorizadas | Tempo de execução, concorrência, orçamento e limites do plano |
| Cloudflare R2 | Evidências e artefatos temporários | Retenção, volume, operações e acesso segregado |
| PostgreSQL / fila | Banco e fila inicial a decidir; Redis opcional | Isolamento, persistência, latência, recuperação e limites |
| Resend | Notificações por e-mail | Franquia diária/mensal e volume em incidentes |
| GitHub e fontes de logs | Leitura autorizada; consulta sob demanda | Escopos, revogação, limites de API, retenção e custos de terceiros |
| IA | Classificação seletiva e propostas de manutenção revisadas por humanos | Custo por investigação, qualidade, privacidade, limites de contexto |
| DigitalOcean | Não contratado inicialmente | Alternativa futura para diagnóstico independente; não equivale a redundância do backend |

O orçamento inicial de R$ 105/mês é para o MVP, não para todas as escalas. Uma instância única é ponto único de falha. A arquitetura deve permitir separar banco, API e processamento quando a carga exigir, mantendo interfaces independentes de fornecedores.

## 3. Premissas de catálogo e consumo

Frequência aprovada: **5 minutos** para disponibilidade; 8.640 checagens por monitor em um mês de 30 dias. Não oferecer 1 minuto no lançamento. Performance externa e fluxos comerciais estão aprovados no escopo, mas suas franquias e cadências comerciais ainda não foram aprovadas.

| Plano | Sites aprovados | Investigações/mês aprovadas | Monitores (hipótese inicial para cálculo) |
|---|---:|---:|---:|
| Free | 1 | 0 | 1; consumo gratuito a modelar separadamente |
| Essential | 1 | 0 | 1 |
| Uptime | 50 | 0 | 50 |
| Integrity | 5 | 0 | 5 |
| Developer Lite | 1 | 3 | 1 |
| Developer | 3 | 10 | 3 |
| Professional | 10 | 30 | 10 |
| Agency | 30 | 60 | 30; proposta de ampliação para 300 ainda em avaliação |

Site é domínio/aplicação; monitor é uma verificação recorrente de um endereço autorizado. Página de performance e jornada comercial são franquias independentes. Não confundir renderizações por dia com monitores a cada cinco minutos.

### Hipóteses de consumo para dimensionar

- Mix de referência (pagantes): 40% Essential, 35% Developer, 20% Professional e 5% Agency. É uma hipótese histórica, não previsão de vendas; não inclui Free, Uptime, Integrity ou Developer Lite. Novos mixes devem ser simulados antes de confirmar a capacidade.
- 100% das vagas de sites ocupadas: média de 4,95 sites e 12,5 investigações disponíveis por cliente pagante nesse mix.
- Integridade: 10 renderizações por site/dia, 15 s médios cada; 5 análises visuais seletivas por IA/site/mês.
- Performance: cenário de dimensionamento de 2 páginas por site/dia, 60 s por coleta.
- Fluxos: cenário de dimensionamento de 1 jornada autorizada por site/dia, 120 s por execução (tempo acumulado de navegador); ambiente/conta de teste quando houver efeitos externos, sem transação real. Não equivale a franquia comercial aprovada.
- Investigações: medir 0%, 50% e 100% de uso; R$ 2 por investigação como hipótese de custo médio. A qualidade do diagnóstico não dispensa revisão humana.

## 4. Cenários de carga de disponibilidade

| Pagantes | Sites | Base: 1 monitor/site | Base: verificações/mês | Estresse: 10 monitores/site | Estresse: verificações/mês |
|---:|---:|---:|---:|---:|---:|
| 100 | 495 | 495 | 4.276.800 | 4.950 | 42.768.000 |
| 500 | 2.475 | 2.475 | 21.384.000 | 24.750 | 213.840.000 |
| 1.000 | 4.950 | 4.950 | 42.768.000 | 49.500 | 427.680.000 |
| 5.000 | 24.750 | 24.750 | 213.840.000 | 247.500 | 2.138.400.000 |

O cenário de estresse aplica dez monitores por site a todo o mix, embora isso não seja oferta aprovada. Um cenário intermediário de ampliação apenas da Agency resulta em 1.845 monitores para 100 pagantes (495 sites), ou 15.940.800 verificações mensais, antes de confirmações adicionais. Avaliar separadamente confirmações, rechecagens contextualizadas, falhas transitórias e crescimento gratuito; não presumir que toda checagem usa o Worker secundário.

Taxa média de verificações, considerando distribuição uniforme: cenário base de 100 clientes = 1,65/s; estresse = 16,5/s. Para 5.000 clientes: 82,5/s e 825/s. São taxas médias teóricas, não testes de carga nem capacidade suportada pelo CX23. O teste deve considerar picos, atrasos do agendador e confirmações autorizadas, sem sobrecarregar sistemas de terceiros.

## 5. Navegador, performance e diagnóstico

| Pagantes | Renderizações/mês | Performance/mês | Jornadas/mês | Browser-horas/mês | Investigações/mês (100%) |
|---:|---:|---:|---:|---:|---:|
| 100 | 148.500 | 29.700 | 14.850 | 1.608,75 | 1.250 |
| 500 | 742.500 | 148.500 | 74.250 | 8.043,75 | 6.250 |
| 1.000 | 1.485.000 | 297.000 | 148.500 | 16.087,50 | 12.500 |
| 5.000 | 7.425.000 | 1.485.000 | 742.500 | 80.437,50 | 62.500 |

Horas = soma de renderizações × 15 s, coletas de performance × 60 s e jornadas × 120 s, dividida por 3.600. São cargas aditivas conservadoras: quando uma mesma execução serve a duas finalidades, medir a economia de reutilização. Concorrência média teórica de navegador: 2,23; 11,17; 22,34; 111,72 sessões equivalentes, respectivamente (horas/720). Verificar picos e franquias/limites efetivos, duração e concorrência faturável. Não presumir que 120 s seja permitido em uma única sessão sem validar as condições do serviço de navegador.

## 6. Volume, retenção e custos

### Retenção proposta para avaliação (não aprovada comercialmente)

- Checagens bem-sucedidas: registro mínimo, sem HTML integral. Dados detalhados por 7 dias e agregados de disponibilidade/latência por 90 dias.
- Incidentes e histórico: 90 dias; evidência visual somente quando necessária, meta de 30 dias para o artefato.
- Logs e código: consulta de contexto relevante sob demanda; evitar replicar repositórios e logs completos; descartar artefatos temporários após a investigação. Retenção por plano e obrigações de privacidade ainda a decidir.

Para estimativa, considerar 250–1.000 bytes por registro técnico antes de índices, metadados, replicação e overhead do banco. Em 100 clientes com 4.276.800 checagens/mês (base), são cerca de 1,07–4,28 GB de dados brutos/mês; com 42.768.000 (estresse), 10,69–42,77 GB/mês. Com retenção de 7 dias, o cenário de estresse ocupa cerca de 2,49–9,98 GB brutos, sem overhead. Em 5.000 clientes, o cenário de estresse equivale a aproximadamente 534,6–2.138,4 GB brutos/mês. A equipe deve medir o tamanho real e testar o custo de consultas, agregações, expurgo e backup.

Evidências: uma hipótese de 1% das renderizações com evidência de 1 MB resulta em cerca de 1,49 GB/mês para 100 clientes e 74,25 GB/mês para 5.000, apenas para integridade. Medir também evidências de performance, jornadas e investigações. Tráfego deve ser estimado com tamanho médio real da resposta, taxa de erro, artefatos, logs e overhead; separar ingress/egress de cada fornecedor e confirmar franquias.

### Custo variável ilustrativo

Hipóteses anteriores: R$ 0,00002 por checagem técnica; R$ 0,0025 por renderização; R$ 0,03 por avaliação visual IA; R$ 0,01 por coleta de performance; R$ 0,02 por jornada; R$ 2 por investigação. Os custos são reservas de planejamento, não valores medidos. O custo de uma checagem pode ser absorvido em parte pelo servidor fixo ou mudar com escala; evitar dupla contagem.

| Pagantes | Estresse (10 monitores/site), 100% investigações | Receita ilustrativa do mix |
|---:|---:|---:|
| 100 | R$ 4.394,86 | R$ 7.590,00 |
| 500 | R$ 21.974,30 | R$ 37.950,00 |
| 1.000 | R$ 43.948,60 | R$ 75.900,00 |
| 5.000 | R$ 219.743,00 | R$ 379.500,00 |

Valores não incluem crescimento da infraestrutura, tributos, suporte, notificações além da franquia, armazenamento adicional ou custo de aquisição. Não usar como previsão de lucro líquido. Considerando 10% de provisão sobre vendas, essa hipótese de estresse não atinge a meta de margem de 60%; a viabilidade depende do mix real e das franquias aprovadas. Medir custos em vez de prometer expansão linear.

## 7. Disponibilidade, recuperação e escalabilidade

- MVP não possui alta disponibilidade garantida. Proposta interna de referência para o piloto: RPO de até 24 h e RTO de até 4 h, sujeitos à validação. Não divulgar SLA contratual sem teste e aceite. Definir alertas para falhas da própria plataforma independentemente dela.
- Backup automático, criptografado e com cópia separada do servidor principal; testar restauração completa antes do piloto. Documentar responsabilidade, frequência, retenção e recuperação de credenciais/configuração.
- Filas de processamento persistentes, controle de concorrência e prioridade por classe de trabalho, com visibilidade de atrasos. Isolar tarefas pesadas de navegador e IA da API. Deduplicar incidentes; não investigar repetidamente o mesmo evento.
- Critério preliminar de expansão: uso sustentado acima de 70% de CPU ou RAM, atraso recorrente do agendador, fila não drenada dentro da janela contratada, saturação de armazenamento ou degradação do banco. São gatilhos propostos, a ajustar após testes.
- Avaliar expansão vertical e separação de banco/processamento antes de novos componentes. Incorporar provedor adicional somente se houver justificativa de confirmação independente ou cobertura geográfica; não confundir com redundância de dados.
- Segurança: autorização de domínios/repositórios/telemetria, mínimo privilégio, isolamento por cliente, proteção de credenciais, bloqueio de recursos privados e não autorizados, minimização e exclusão de dados, orçamento por investigação e revisão humana. Não contornar bloqueios ou efetuar testes intrusivos.

## 8. Plano de validação técnica

Usar simuladores e ambientes próprios de teste, sem direcionar carga de benchmark para serviços de terceiros. O objetivo é avaliar capacidade da aplicação de monitoramento, não reproduzir vulnerabilidades.

| Teste | Medir | Resultado esperado |
|---|---|---|
| Carga de agendamento e backend | CPU, RAM, fila, latência, erro, janela cumprida | Definir capacidade validada por instância |
| Banco e retenção | Bytes por registro, índices, consulta, agregação, backup e expurgo | Confirmar custo de armazenamento e recuperação |
| Confirmação independente | Volume adicional, latência, falsos positivos | Definir custo e critérios de confirmação |
| Navegador e performance | Duração p50/p95, horas faturadas, concorrência, volume de evidências | Definir franquia sustentável por plano |
| Jornadas autorizadas | Duração, etapas, falhas inconclusivas | Estimar custo por jornada e cobertura |
| Diagnóstico assistido | Custo real por investigação, tokens, qualidade, p50/p95, limites | Validar premissa de R$ 2 e orçamento máximo |
| Isolamento e autorização | Segregação, revogação, não acesso a dados alheios | Aprovação de segurança e privacidade |
| Recuperação | Tempo e perda de dados após restauração controlada | Validar RPO/RTO propostos |

Executar cenários crescentes até o limite seguro dos recursos próprios; documentar ambiente, configurações, métricas e resultados. Não extrapolar da taxa média isoladamente. Relatar custo fixo e incremental efetivo por cenário e por operação.

## 9. Parecer solicitado ao time técnico

1. O CX23 com PostgreSQL e fila local suporta qual quantidade de sites e monitores, dentro da janela de 5 minutos? Qual a reserva de capacidade?
2. Qual recurso satura primeiro (CPU, memória, disco, rede, I/O, banco, fila)?
3. Qual o custo real por mil verificações e por renderização, performance e jornada? Qual o custo adicional de confirmação?
4. Quais limites e custos de Cloudflare Workers/Browser Run incidem no uso previsto, incluindo concorrência e franquias compartilhadas?
5. Qual retenção pode ser sustentada no MVP? Qual o volume real por cliente?
6. Qual configuração de backup e recuperação atende os requisitos propostos? Quais custos e riscos?
7. Qual a ordem e custo de ampliação para 100, 500, 1.000 e 5.000 clientes? Existe alternativa de melhor custo-benefício, mantendo funcionalidades?
8. Quanto custa investigar defeitos de funcionamento com dados autorizados em casos simples, médios e complexos? Quais limites são necessários?
9. Que lacunas de segurança, proteção de dados, controle de acesso e operação precisam ser resolvidas antes de pilotos?
10. Quais franquias por plano recomenda contratar e ofertar comercialmente, sem inviabilizar a meta financeira?

**Entrega esperada:** parecer de capacidade com arquitetura recomendada, limites validados por cenário, planilha/tabela de custos fixos e variáveis, testes e evidências de medição, riscos e ações para lançamento. Registrar decisões aprovadas na documentação de arquitetura/finanças; não tomar as hipóteses deste documento como especificações comerciais fechadas.

Referências de cobrança: https://developers.cloudflare.com/workers/platform/pricing/ ; https://developers.cloudflare.com/browser-run/pricing/ ; https://developers.cloudflare.com/r2/pricing/ ; https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/ . Verificar condições vigentes na homologação.
