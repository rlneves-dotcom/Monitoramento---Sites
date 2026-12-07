# Rascunho — Privacidade e consentimento

**Status:** RASCUNHO LOCAL — **não publicar**. SPRINT-089 / HANDOFF-PROD-155.  
**Alinhamento:** comportamento atual do MVP em ambiente local (`prisma/schema.prisma`, área autenticada).

## 1. Controlador e contexto

| Item | Conteúdo atual | Pendente Renato |
|---|---|---|
| Nome comercial do serviço | “Monitoramento - Sites” (técnico) | Nome comercial definitivo (R1) |
| Controlador / razão social | Não definido neste repositório | Identidade jurídica e DPO/contato |
| Base legal (LGPD) | Hipótese: execução de contrato + legítimo interesse operacional | Confirmação jurídica |

## 2. Dados tratados pelo MVP (local)

| Categoria | Exemplos no produto | Finalidade |
|---|---|---|
| Conta | e-mail, hash de senha, sessões, tentativas de login | Autenticação e segurança da conta |
| Organização | nome da org, membros, convites, eventos de membership | Isolamento multi-tenant e colaboração |
| Sites monitorados | hostname normalizado, metadados do site | Prestação do monitoramento |
| Observações / saúde | `SiteObservation`, incidentes, notas, evidências | Detecção e histórico operacional |
| Preferências | alertas, retenção exibida (SPRINT-031) | Personalização e transparência |
| Planos / consumo | plano, eventos de mudança, franquias | Limites do serviço |
| Artefatos de diagnóstico | imports de logs, contexto de versão/deploy, jornadas sintéticas | Diagnóstico assistido (ambiente controlado) |
| Telemetria de handoff/IA | métricas administrativas em `docs/handoff` | Eficiência operacional interna — **não** é dado do cliente final publicado |

**Não coletados neste MVP local:** pagamento real, cartão, documentos de identidade, geolocalização fina, marketing pixels externos.

## 3. Consentimento e pontos de coleta

| Ponto | Comportamento atual | Consentimento |
|---|---|---|
| Cadastro (`/cadastro`) | Criação de conta com e-mail e senha ≥8 | Aceite implícito ao criar conta — **texto de aceite publicado pendente** |
| Login | Sessão autenticada | Necessário à prestação |
| Cadastro de site | Hostname autorizado na org | Necessário à prestação |
| Preferências de avisos | Opt-in/out locais de leitura/silêncio | Preferência do usuário autenticado |
| Retenção (`/retencao`) | Exibição somente leitura da política efetiva | Transparência; sem purge pelo usuário nesta tela |

## 4. Retenção (espelho SPRINT-031)

Referência operacional já documentada: observações (100 registros), app logs (30 dias), version-deploy (90 dias), evidências (ciclo do incidente). Alterar prazos ou purge automatizado exige nova sprint + decisão.

## 5. Compartilhamento e subprocessadores

| Destino | Estado MVP local |
|---|---|
| Infra cloud (Hetzner, Cloudflare, e-mail) | **Não ativo** neste PC; premissas em `docs/02` |
| Pagamentos / analytics externos | Ausentes |
| Autoridades | Somente se obrigação legal futura — **a definir** |

## 6. Direitos do titular (pendentes de canal)

Acesso, correção, exclusão, portabilidade e oposição: **canais e prazos a definir por Renato** antes de publicar. O produto local já isola dados por organização e autenticação.
