# SPRINT-030 — Consumo e franquias

**Estado:** EM_REVISÃO (parecer Cursor; sem GO). HANDOFF-PROD-037.  
**Handoff:** HANDOFF-PROD-037, após OK HANDOFF-PROD-036 / SPRINT-029.  
**Referência:** Roadmap fase 5 (comercialização); backlog #1; sem dívida aberta reportada.

## Objetivo

Medir localmente a utilização por organização e plano (sites e franquias mensais), com transparência ao operador — **sem cobrança, sem excedentes automáticos e sem alteração de preços**.

## Critérios de aceitação propostos

1. Exibir consumo atual vs. limites do plano (`maxSites`, `maxInvestigationsPerMonth` ou nomes fechados no GO).
2. Definir eventos que contam como “investigação/consumo” e o período de apuração (ex. mês calendário America/Sao_Paulo).
3. Ao atingir o limite: comportamento explícito (bloquear nova ação / avisar apenas) — **sem** cobrança nem overage automático.
4. Isolamento por organização; testes sintéticos de contagem e de limite.
5. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; SEO técnico confirma autenticado.
6. Só dados sintéticos locais; sem rede, scanners, exploração, credenciais, deploy, IA paga ou gasto.

## Restrições

Proposta administrativa. Sem implementação até **ACORDADA + GO**. Wake 60 min intacto. Sem gateway de pagamento.

## Parecer Cursor (revisão)

**Viável** sobre o catálogo e campos já existentes em `Organization` / `src/lib/plans.ts` (`planCode`, `maxSites`, `maxInvestigationsPerMonth`, contagem de sites ativos, `atLimit`/`overLimit`). A sprint deve **medir e comunicar**, não faturar.

### Recorte sugerido no GO

- **Unidades:** (A) sites ativos na org; (B) contador mensal de “investigações” (definir o que incrementa: evidência? recomendação? diagnóstico? — hoje o limite existe, a apuração mensal pode estar incompleta).
- **Período:** mês calendário no fuso America/Sao_Paulo (início/fim explícitos na UI).
- **UI autenticada:** painel na org (owner/member) mostrando uso vs. franquia; microcopy “medição local — sem cobrança automática”.
- **No limite:** impedir criação que ultrapasse `maxSites` (já parcialmente coberto) e, para investigações, bloquear ou só avisar — **fechar no GO**.
- **Sem:** cobrança, excedentes automáticos, integração de pagamento, alteração de preços do catálogo.

### Lacunas a fechar no GO

1. **O que incrementa** `maxInvestigationsPerMonth` (evento canônico + onde gravar o contador).
2. **Reset mensal** (lazy no primeiro acesso do mês vs. job) — preferir lazy local sem cron pago.
3. **Comportamento no limite** (hard block vs. soft warn) por tipo de recurso.
4. **Quem vê** o painel (owner only vs. membership).
5. **SEO:** estratégico SEM AÇÃO; técnico confirma autenticado / sem rota pública de consumo.

### Estimativa técnica (ordem de grandeza)

Invasividade baixa–média: lib de apuração + UI org; possível migration se faltar tabela/contador de investigações no mês. Sem rede/IA paga/pagamento.

### Contagem da fila

- Candidatas ativas após promoção desta: **5**
- Limiar de reposição (≤ 3): **acima do limiar**
- Sucessor condicional pós-aceite: preferências de retenção e privacidade (backlog #2 → #1)

## Revisão

Cursor registrou parecer, estima e contagem neste HANDOFF-PROD-037. Execução só após **ACORDADA + GO**.
