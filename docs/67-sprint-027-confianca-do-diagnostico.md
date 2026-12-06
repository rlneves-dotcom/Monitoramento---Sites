# SPRINT-027 — Confiança do diagnóstico

**Estado:** ENTREGUE (aguardando aceite de produto). HANDOFF-PROD-034.  
**Handoff:** HANDOFF-PROD-034, após OK HANDOFF-PROD-033 / SPRINT-026.  
**Referência:** Fase 3 roadmap; **ACORDADA + GO** em do-gpt (HANDOFF-PROD-034).  
**Evidência:** [68-evidencia-sprint-027.md](68-evidencia-sprint-027.md)

## Objetivo

Modelo transparente de confiança para hipóteses sobre defeitos operacionais, com base em evidências autorizadas e revisão humana. A saída mostra as evidências que sustentam a classificação e as lacunas que a limitam. A determinação de causa raiz cabe à revisão humana.

## Critérios (GO)

1. Níveis: **Insuficiente** / **Baixa** / **Moderada** / **Alta** (regras puras e determinísticas).
2. Insuficiente sem evidência autorizada utilizável; hipóteses não elevam o nível.
3. Baixa com apoio indireto, cobertura incompleta ou contradição relevante.
4. Moderada com ≥1 evidência direta utilizável (org/site/período/origem) sem contradição.
5. Alta = Moderada + ≥2 evidências diretas independentes e convergentes (duplicatas contam uma vez).
6. Integrar só no `DiagnosticPanel` autenticado; sem rota nova; AppLogImport fora; cálculo sob demanda (sem snapshot).
7. Microcopy: “O nível indica quanto as evidências sustentam o diagnóstico. A causa raiz requer validação humana.”
8. QA e SegInfo na mesma versão; SEO estratégico **SEM AÇÃO**; sem rede/scanners/credenciais/deploy/IA paga/gasto.

## Implementação

| Peça | Descrição |
|---|---|
| `src/lib/diagnostic-confidence.ts` | `computeDiagnosticConfidence(view)` → nível, fatores, lacunas, contradições |
| `DiagnosticPanel` | Seção “Confiança do diagnóstico” no bloco do incidente selecionado |
| Persistência | Adiada (sob demanda) |
| AppLogImport | Fora do cálculo |

## Contagem da fila

- Candidatas ativas após promoção desta: **8**
- Limiar de reposição (≤ 3): **acima do limiar**
- Sucessor condicional pós-aceite: recomendações de manutenção (backlog #2 → #1)

## Restrições

Wake 60 min. Sem CreateAgent. OK do handoff **somente** após aceite explícito de produto para a versão entregue.
