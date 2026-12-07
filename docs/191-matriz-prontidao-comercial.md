# Matriz — prontidão comercial e implantação (SPRINT-088)

**Handoff:** HANDOFF-PROD-154  
**Branch:** `cursor/sprint-088-prontidao-c931`  
**Data:** 2026-12-07 00:05 (America/Sao_Paulo)  
**Isolamento:** apenas documentação local; sem rede, gasto, CreateAgent, deploy ou publicação.

Classificação:
- **Disponível (local)** — existe no repositório com evidência de sprint/rota/script.
- **Parcial** — base local existe; falta fechamento comercial ou cloud.
- **Planejado** — no roadmap/docs; sem entrega local suficiente para venda.

## 1. Matriz de funções

| Função | Classificação | Evidência local |
|---|---|---|
| Cadastro / login / sessão | Disponível | `/login`, `/cadastro`; SPRINT-001 |
| Organizações e isolamento multi-tenant | Disponível | `/organizacao`, `/org/[orgId]/*`; SPRINT-001/003 |
| CRUD de sites + limite de plano | Disponível | `/sites`, `/sites/novo`; SPRINT-001/005 |
| Planos e franquias (catálogo interno) | Disponível | `/plano`; `docs/02`; SPRINT-005/030 |
| Estado de saúde + histórico | Disponível | detalhe do site; SPRINT-006/011 |
| Caixa de avisos + preferências | Disponível | `/avisos`; SPRINT-007/043–082 |
| Retorno de filtros à caixa | Disponível | SPRINT-083 |
| Equipe / revisores | Disponível | `/equipe`; SPRINT-004 |
| Retenção e privacidade (preferências) | Disponível | `/retencao`; SPRINT-031 |
| Relatórios CSV (site/org/lista) | Disponível | `/relatorio`, exports; SPRINT-014/015/063 |
| Comparar saúde entre sites | Disponível | `/sites/comparar`; SPRINT-045/064 |
| Jornada MVP autenticada | Disponível | `/jornada-mvp`; SPRINT-084 |
| Presença pública / SEO base | Disponível | `/`, `/planos`, `/faq`, etc.; SPRINT-008 |
| Coleta disponibilidade local 5 min | Disponível | probe local; SPRINT-009/018 |
| Integridade por palavra-chave (local) | Disponível | SPRINT-019 |
| Performance de experiência (local) | Disponível | SPRINT-021 |
| Fluxos comerciais **simulados** | Disponível | SPRINT-022 (sem transação real) |
| Diagnóstico assistido + confiança | Disponível | SPRINT-023–027 |
| Recomendações / recuperação | Disponível | SPRINT-028/029 |
| Onboarding autenticado | Disponível | SPRINT-033 |
| Administração comercial local | Disponível | SPRINT-034 |
| Validação de piloto (checklist) | Disponível | SPRINT-035 |
| Backup/restore harness local | Disponível | `npm run db:backup-restore:*`; SPRINT-085 |
| Capacidade/custo sintético local | Parcial | `npm run capacity:measure`; SPRINT-086 — lacunas cloud/R$ |
| UX/a11y jornadas essenciais | Disponível | SPRINT-087 @ `c888b37` |
| Cobrança real / gateway / NF | Planejado | `docs/02`, `docs/05` — sem integração |
| Publicação / DNS / Cloudflare prod | Planejado | `docs/05` decisões pendentes |
| Hetzner capacidade real medida | Planejado | SPRINT-086 lacunas; premissa R$ 105 a validar |
| White-label / gestão multi-cliente Agency | Planejado | `docs/02` (Professional/Agency) |
| Fontes de logs de produção do cliente | Planejado | `docs/05` — escopos/custos a validar |
| Políticas/termos/privacidade publicados | Planejado | `docs/05` pendente |
| Nome comercial definitivo | Planejado | `docs/05` pendente |
| Marketing / aquisição / orçamento | Planejado | `docs/05` pendente |
| Confirm acessível (desativar site) | Planejado | P3 SPRINT-087 encaminhado |

## 2. Dependências e decisões de Renato

| # | Decisão / dependência | Condiciona | Fonte |
|---|---|---|---|
| R1 | Nome comercial do produto | Branding, domínio, materiais | `docs/05` |
| R2 | Autorizar gasto/contratação (Hetzner, Cloudflare, domínio, Resend…) | Implantação infra | `docs/02` / `docs/05` |
| R3 | Validar R$ 105 fixos e unit economics com custos reais | Precificação sustentável | `docs/02`; S086 lacunas |
| R4 | Regime tributário, meios de pagamento, provisão 10% | Cobrança real | `docs/02` / `docs/05` |
| R5 | Políticas de privacidade, termos, suporte, responsabilidade | Publicação / compliance | `docs/05` |
| R6 | Publicar páginas / ativar indexação externa | Descoberta orgânica | SPRINT-008 + `docs/05` |
| R7 | Escopo de logs/GitHub do cliente no 1º release | Diagnóstico em prod | `docs/05` |
| R8 | Metas, canal, pilotos com agências, orçamento marketing | Go-to-market | `docs/05` |
| R9 | Capacidade cloud real (Hetzner + CF; DigitalOcean?) | Escala e SLA | S086; `docs/05` |
| R10 | Qualquer acesso externo, deploy ou produção | Efeito fora do PC local | mandato vigente |

**Não exige Renato (já delegado):** promoção de candidatas do roadmap, revisão técnica sem dúvida bloqueante, aceite GPT de entregas locais documentais/código isolado.

## 3. Isolamento desta entrega

| Controle | Resultado |
|---|---|
| Alteração em `src/` | Não |
| Rede externa / deploy / publicação | Não |
| CreateAgent / gasto | Não |
| Efeito | Somente docs no repositório local |

## 4. Lacunas explícitas (não bloqueiam o inventário)

- Premissas financeiras cloud ainda `not_verifiable` / `partial` (SPRINT-086).
- Fila de candidatas após esta sprint: reposição necessária (≤3).
- P3 a11y (`window.confirm`) permanece na fila de refinamentos.
