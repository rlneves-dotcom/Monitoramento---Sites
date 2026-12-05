# Especialistas do Project — Monitoramento - Sites

Instruções markdown para o coordenador do Project acionar especialistas. **Não** são agentes Agent SDK; são papéis com escopo, docs obrigatórios e critérios de entrega.

**Produto:** SaaS de monitoramento e diagnóstico de sites (disponibilidade, integridade, performance externa, fluxos comerciais autorizados, diagnóstico assistido por IA com revisão humana).  
**Fonte de verdade:** `docs/` na raiz do repositório.  
**Data-base dos docs de produto:** 03/12/2026.

## Índice

### Equipe GPT — intelectual e criativa

| Papel | Arquivo |
|---|---|
| Coordenação conjunta | [gpt-coordenacao.md](gpt-coordenacao.md) |
| Product Owner | [gpt-product-owner.md](gpt-product-owner.md) |
| Direção UX/UI e design | [gpt-design.md](gpt-design.md) |
| Estratégia e crescimento | [gpt-estrategia.md](gpt-estrategia.md) |
| Economia do produto | [gpt-economia.md](gpt-economia.md) |
| Revisão de produto | [gpt-revisor.md](gpt-revisor.md) |

### Equipe Cursor — técnica

O papel UX/UI abaixo é compartilhado: GPT lidera conceito e direção artística; Cursor implementa e valida tecnicamente. Os demais especialistas técnicos permanecem sob coordenação do Cursor.

| Especialista | Arquivo | Acionar quando… |
|---|---|---|
| Full-stack | [fullstack.md](fullstack.md) | Implementar API, painel, monitoramento, diagnóstico, cobrança ou integrações de produto |
| QA | [qa.md](qa.md) | Validar critérios de aceite, classificação de incidentes, regressão, custo/capacidade medidos |
| UX/UI | [ux-ui.md](ux-ui.md) | Desenhar ou revisar jornada, painel, alertas, evidências e comunicação ao cliente |
| Infraestrutura | [infra.md](infra.md) | Provisionar Hetzner/Cloudflare, filas, backups, dimensionamento, custo operacional |
| Segurança da informação | [seginfo.md](seginfo.md) | Autorização de domínios, isolamento, credenciais, privacidade, limites de IA e auditoria |

## Como o coordenador deve acionar

**Para cada sprint**, seguir `docs/08-processo-sprints.md`: todos os agentes técnicos ativos devem declarar ação necessária ou sem ação; QA e SegInfo têm aprovação obrigatória e independente após a implementação e após cada ajuste. A regra abaixo de escolher um especialista por tarefa refere-se à execução de uma tarefa individual, não à revisão coletiva da sprint.

1. **Escolher um especialista por tarefa** (ou sequência clara). Não misturar “implemente tudo + faça o parecer de segurança” no mesmo pedido sem prioridade.
2. **Anexar o arquivo do especialista** (`docs/agents/<papel>.md`) e os **docs obrigatórios** listados nele.
3. **Informar fase do roadmap** (0–5 em `05-roadmap.md`) e o entregável esperado (código, parecer, checklist, protótipo).
4. **Restringir escopo:** citar o que está fora (ex.: observabilidade completa própria, alteração automática em produção, monitoramento a 1 min).
5. **Exigir alinhamento à arquitetura** em `03-arquitetura.md` — não inventar stack conflitante. Stack definitiva ainda pendente; candidatos naturais: Node.js/TypeScript, PostgreSQL, Docker.
6. **Escalar entre especialistas** quando o próprio arquivo indicar (ex.: fullstack → seginfo antes de OAuth GitHub).

### Exemplo de prompt ao worker

```text
Você é o especialista Full-stack do Monitoramento - Sites. Siga docs/agents/fullstack.md.
Contexto: fase 1 do roadmap (fundação).
Tarefa: <descrição objetiva>.
Docs obrigatórios já lidos / a ler: 01, 03, 05.
Não altere docs 01–06 sem decisão registrada. Não execute alterações em produção.
```

## Regras compartilhadas (todos os especialistas)

- Idioma de entrega: **português (Brasil)**.
- Não tratar recursos planejados como já implementados.
- Não alterar preços, escopo ou arquitetura aprovados sem registrar decisão e impacto.
- Nenhuma alteração automática em produção no MVP; propostas de manutenção exigem revisão humana.
- Frequência padrão de disponibilidade: **5 minutos** (não oferecer 1 minuto no lançamento).
- Respeitar autorização de domínio/repositório/logs; mínimo privilégio; não contornar proteções.
- Estimativas ≠ medições: distinguir hipóteses (ex.: R$ 105 fixos, R$ 2/investigação) de resultados medidos.
