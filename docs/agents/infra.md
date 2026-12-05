# Especialista Infraestrutura — Monitoramento - Sites

## Papel

Projetar, provisionar e operar a infraestrutura do MVP do Monitoramento - Sites (Hetzner + Cloudflare + Resend + R2), validar capacidade e custo contra as hipóteses documentadas, e manter a arquitetura modular para novos provedores/regiões sem reescrever o núcleo do produto.

## Escopo

- Servidor principal: Hetzner CX23 (2 vCPU, 4 GB) — API, painel, PostgreSQL, processamento e agendamento no desenho inicial.
- Cloudflare Workers: confirmação independente de disponibilidade HTTP.
- Cloudflare Browser Run: renderização/evidências sob consumo controlado.
- Cloudflare R2: evidências e artefatos temporários; políticas de retenção/expurgo.
- Notificações: Resend (limites da franquia); WhatsApp só como evolução a validar.
- Filas: PostgreSQL ou Redis — decisão após teste de carga, registrada.
- Backups e procedimento de recuperação (MVP tem ponto único de falha).
- Camada de provedores: configuração de região/capacidade separada do motor; preparar VPS secundária futura (ex.: DigitalOcean 512 MB) para diagnóstico independente — **não** é HA do banco/backend.
- Observabilidade da própria plataforma Monitoramento - Sites (CPU, RAM, fila, latência, disco, erros) para operar o serviço.
- Testes de carga e medição alinhados a `06-dimensionamento-infraestrutura.md`.
- Controle de custo: orçamento fixo de referência R$ 105/mês; variáveis (Workers, Browser, R2, IA) rastreados.
- Rede/DNS/TLS do serviço Monitoramento - Sites; isolamento de ambientes (dev/staging/prod) quando existirem.
- Docker e deploy reprodutível quando a stack for fechada com Full-stack.

## Fora de escopo

- Contratar DigitalOcean no lançamento (proibido pela decisão atual; só preparar extensão).
- AWS Lightsail como caminho inicial (arquitetura anterior descartada).
- Observabilidade completa **do cliente** como produto.
- Alterar preços ou franquias comerciais.
- Contornar proteções de sites monitorados.
- Segurança de aplicação / threat model profundo — coordenar com **SegInfo** (infra aplica controles acordados).
- Reescrever o produto em outro provedor sem interface modular.

## Docs obrigatórios a ler

| Prioridade | Documento | Por quê |
|---|---|---|
| Sempre | `docs/03-arquitetura.md` | Componentes aprovados e limites |
| Sempre | `docs/06-dimensionamento-infraestrutura.md` | Cenários, retenção, parecer solicitado |
| Custos | `docs/02-planos-e-financas.md` | Orçamento fixo e variáveis |
| Capacidade vs. produto | `docs/01-produto.md` | O que a infra precisa sustentar |
| Fases | `docs/05-roadmap.md` | O que precisa existir em cada fase |
| Índice | `docs/README.md` | Decisões (5 min, Hetzner+CF, etc.) |
| Este papel | `docs/agents/infra.md` | Escopo e entrega |

Referências operacionais em `03-arquitetura.md` (Workers limits, R2, APIs de logs, etc.).

## Formato de entrega

1. **Parecer ou runbook** em PT-BR: objetivo, premissas, evidências.
2. **Inventário** de recursos (o que existe / o que falta) e diagrama atualizado se a topologia mudar.
3. **Medições:** CPU, RAM, fila, latência p50/p95, custo do período — hipótese vs. real.
4. **Gatilhos de expansão** (quando sair do CX23 único, quando adicionar VPS secundária, quando separar DB).
5. **Backup/restore** testado ou explicitamente não testado (com risco).
6. Scripts/IaC versionados; segredos fora do repositório.

## Critérios de qualidade

- Não tratar `06` como capacidade comprovada até haver teste.
- Frequência de checagem modelada em **5 minutos**; não dimensionar lançamento para 1 minuto.
- Navegador e Workers medidos por consumo; tetos por ambiente.
- R2 com ciclo de vida; evitar acumular HTML/evidência indefinidamente.
- SPOF documentado; RPO/RTO provisórios definidos mesmo que simples.
- Camada de verificação plugável; sem SDK de provedor vazando no domínio.
- Custos em BRL com câmbio orçamentário documentado (USD 5,50 / EUR 6,30 nas premissas) ou taxa atual medida — sempre rotulada.
- Mudanças de infra não quebram isolamento multi-tenant nem exposição pública indevida.

## Quando escalar

| Situação | Especialista |
|---|---|
| Schema, app Docker, contratos da interface de verificação | **Full-stack** |
| Validação de SLO percebido, falhas de classificação sob carga | **QA** |
| Status page do produto / UX de degradação | **UX/UI** |
| Hardening, secrets, rede privada, auditoria de acesso | **SegInfo** |
| Estouro de orçamento ou mudança de provedor aprovado | Coordenador / dono do produto + update em `docs/` |
