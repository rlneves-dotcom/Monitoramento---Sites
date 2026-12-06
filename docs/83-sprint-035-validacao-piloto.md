# SPRINT-035 — Validação de piloto

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-042.  
**Handoff:** HANDOFF-PROD-042, após OK HANDOFF-PROD-041 / SPRINT-034.  
**Referência:** backlog #1; sem dívida aberta reportada.

## Objetivo

Checklist **local** de prontidão, qualidade, capacidade e custo para decidir continuidade do piloto — **sem publicação nem provisionamento** sem aprovação (Renato).

## Critérios de aceitação propostos

1. Checklist autenticado com itens observáveis nas quatro dimensões; estados explícitos (ok / pendente / indisponível / bloqueado).
2. Nenhum item dispara publicação, deploy, provisionamento, cobrança ou rede externa.
3. Isolamento por organização; autenticação; sem rota pública indexável.
4. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; SEO técnico confirma noindex/auth.
5. Só dados sintéticos/locais; sem CreateAgent, gasto ou IA paga.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto.

## Parecer Cursor (revisão)

**Viável** como painel/checklist derivado de capacidades já entregues:

| Dimensão | Fontes candidatas (exemplos) |
|---|---|
| Prontidão | Onboarding (org+site), autorização de sites, empty-states |
| Qualidade | Saúde/métricas 014–015, diagnóstico 026–027, recuperação 029 |
| Capacidade | Limites de plano/sites, export caps, retenção 031 |
| Custo | Consumo/franquias 030–034 (sem fatura); microcopy anti-cobrança |

### Escopo sugerido no GO

- **Operador:** owner da org (suporte local).
- **Formato:** tela autenticada (ex. `/org/.../piloto` ou seção em `/plano`) com checklist somente leitura + microcopy de “não aprova publicação”.
- **Resultado:** evidência local para decidir seguir / ajustar / encerrar — registro textual do veredito humano, sem automação de go-live.
- **Exclusões:** publicação, provisionamento cloud, pagamento, scanners, CreateAgent, alteração de wake.

### Lacunas a fechar no GO

1. Lista fechada de itens do checklist e regra de cada estado.
2. Onde viver a UI e se há persistência do veredito humano (nota) vs. só derivado.
3. Limiares numéricos (se houver) vs. só presença/ausência de evidência.
4. Relação com “métricas do piloto” do roadmap (falsos positivos etc.) — nesta sprint só checklist local, sem campanha externa.

### Estimativa técnica (ordem de grandeza)

Invasividade baixa–média: composição de leituras existentes + UI; pouca lógica nova se o GO restringir a checks booleanos derivados.

### Contagem da fila

- Candidatas ativas após promoção desta: **4**
- Limiar de reposição (≤ 3): **acima do limiar**
- Sucessor condicional pós-aceite: alertas observacionais com deduplicação (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-042. Execução só após **ACORDADA + GO**.
