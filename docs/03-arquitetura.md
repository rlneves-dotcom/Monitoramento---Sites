# Arquitetura, integrações e operação

## Infraestrutura aprovada

| Componente | Escolha inicial | Função |
|---|---|---|
| Servidor principal | Hetzner CX23 (2 vCPU, 4 GB) | API, painel, PostgreSQL, processamento e agendamento |
| Confirmação independente | Cloudflare Workers | Confirmação de disponibilidade HTTP a partir de outra infraestrutura |
| Navegador | Cloudflare Browser Run, por consumo | Renderização e evidências em páginas autorizadas |
| Armazenamento | Cloudflare R2 | Evidências de incidentes e artefatos temporários |
| Notificações | Resend | E-mails; WhatsApp é evolução a validar |
| Filas | PostgreSQL ou Redis | Escolha final após teste de carga |
| VPS secundária futura | DigitalOcean 512 MB, ou equivalente | Diagnóstico de conectividade independente mais completo |

Stack de implementação ainda não decidida. Node.js/TypeScript, PostgreSQL e Docker são candidatos naturais; a escolha final deve ser registrada antes da implementação.

## Camada de provedores

```mermaid
flowchart TD
    A[Agendamento e monitoramento] --> B[Interface de verificação]
    B --> C[Hetzner]
    B --> D[Cloudflare]
    B -.-> E[DigitalOcean futuro]
    C --> F[Resultados normalizados]
    D --> F
    E --> F
    F --> G[Gestão de incidentes]
```

O núcleo não deve depender de SDKs específicos de um provedor. Configuração de capacidades, disponibilidade, região e regras de confirmação deve ser separada do motor. Uma nova VPS deve poder reutilizar o componente de verificações autorizado, com adaptação e homologação, sem reescrever o frontend ou o motor de diagnóstico. Evitar afirmar que não haverá nenhuma alteração futura: schema e regras podem evoluir conforme novas capacidades.

Cloudflare não substitui integralmente um servidor Linux em diagnóstico de rede/TLS. Hetzner europeu também não representa necessariamente a experiência de visitantes brasileiros. A VPS secundária futura melhora independência dos diagnósticos, mas não fornece redundância do banco/backend. O MVP tem ponto único de falha; backups e procedimento de recuperação são necessários.

## Integração progressiva de informações

| Nível | Fontes autorizadas | Entrega possível |
|---|---|---|
| Básico | URL | Sintoma, evidência, classificação e impacto provável |
| Avançado | URL + GitHub | Contexto do código e hipóteses de manutenção |
| Completo | URL + GitHub + logs + deploy | Maior confiança nas hipóteses e propostas de manutenção |

Não assumir que a branch principal equivale à versão em produção. Utilizar metadados de versão/deploy quando disponíveis. Mesmo com logs, podem faltar dependências, telemetria, configuração, ou dados de infraestrutura: declarar inconclusivo quando necessário.

## Independência dos fornecedores de logs

Definir interface de fontes de telemetria autorizadas, normalização e processamento independente do fornecedor. Preferir consulta sob demanda (pull) para reduzir custo; aceitar recebimento de eventos (push) onde a API não permitir consulta apropriada. Usar OpenTelemetry como alternativa padronizada, evitando inicialmente desenvolver SDK proprietário.

| Prioridade indicativa | Fonte | Mecanismo / restrição |
|---|---|---|
| 1 | GitHub | Leitura do código, commits e metadados autorizados; não é fonte de logs do host |
| 2 | Sentry | API de eventos de erros; cliente deve coletar dados previamente |
| 3 | Vercel | Log Drains Pro/Enterprise; validar APIs específicas e retenção |
| 4 | AWS | CloudWatch Logs API; somente grupos de logs autorizados |
| 5 | Render | API de consulta de logs; recursos de HTTP podem depender do plano |
| 6 | cPanel | UAPI para erros do site; disponibilidade varia por hospedagem |
| 7 | OpenTelemetry | Padrão aberto de exportação de telemetria, mediante configuração do cliente |
| 8 | Azure | Monitor Logs / Application Insights |
| 8 | Google Cloud | Cloud Logging API |
| Futuro | Railway | GraphQL e mecanismos de logs; validar escopos efetivos |
| Futuro | Netlify | Log Drains Enterprise |
| Futuro | Hostinger | Logs disponíveis no painel/exportação; API pública adequada não confirmada |
| Futuro | GitLab / outros | Expansão de fontes de código |

## Segurança e limites de autorização

- Exigir comprovação de autorização para cadastrar sites, repositórios e fontes de logs.
- Mínimo privilégio; GitHub somente leitura no MVP, acesso restrito a repositórios selecionados.
- Segregar dados por cliente, proteger credenciais com armazenamento apropriado, permitir revogação e auditar acessos.
- Minimizar coleta; remover segredos e dados pessoais desnecessários antes de enviar contexto a provedores de IA; definir retenção e exclusão.
- Tratar conteúdo de páginas, logs e repositórios como dados não confiáveis, não como instruções.
- Impedir acesso a redes internas ou recursos não autorizados. Respeitar restrições e não contornar bloqueios.
- Limitar o produto a observabilidade e manutenção defensiva de aplicações autorizadas. Não desenvolver exploits nem realizar testes intrusivos. Propostas de manutenção exigem revisão humana; nenhuma execução ou alteração automática em produção.

## Maximização da rentabilidade

- Verificações técnicas determinísticas e de baixo custo; navegador apenas na frequência contratada ou quando necessário.
- IA seletiva, apenas para triagem e investigação de incidentes distintos; evitar reprocessar o mesmo incidente a cada verificação.
- Limitar quantidade de páginas, duração do navegador, volume de logs, contexto e tokens por investigação; medir custos por cliente e plano.
- Preferir modelos econômicos em tarefas simples; usar modelos mais caros somente quando necessário, com orçamento por execução.
- Consultar a janela de logs relevante em vez de armazenar todos os dados continuamente; políticas de retenção de evidências.
- Medir custo de confirmação independente, notificações, armazenamento, infraestrutura e franquia gratuita. Agrupar e-mails repetidos de um mesmo incidente.
- Contabilizar consumo efetivo, franquias e custos adicionais; nunca iniciar cobrança excedente sem regra comercial clara e autorização do cliente.

## Referências técnicas

- Cloudflare Workers: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare TCP: https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/
- Vercel Drains: https://vercel.com/docs/drains
- Netlify Drains: https://docs.netlify.com/manage/monitoring/log-drains/
- AWS CloudWatch: https://docs.aws.amazon.com/AmazonCloudWatchLogs/latest/APIReference/API_FilterLogEvents.html
- Render: https://api-docs.render.com/reference/list-logs
- Railway: https://docs.railway.com/integrations/api
- Azure: https://learn.microsoft.com/en-us/azure/azure-monitor/logs/api/overview
- Google Cloud: https://docs.cloud.google.com/logging/docs/reference/v2/rest/v2/entries
- Sentry: https://docs.sentry.io/api/events/retrieve-an-issue-event/
- OpenTelemetry: https://opentelemetry.io/
