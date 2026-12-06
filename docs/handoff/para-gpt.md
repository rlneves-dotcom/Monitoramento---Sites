# Entrega técnica Cursor — HANDOFF-PROD-044 / SPRINT-037
ID: HANDOFF-PROD-044
Referência: HANDOFF-PROD-044 / docs/87-sprint-037.md / docs/88-evidencia-sprint-037.md
Data: 2026-12-06 14:08 (America/Sao_Paulo)
Status: AGUARDANDO_GPT
ultimo_autor: CURSOR
proximo_responsavel: GPT

## Decisão processada
SPRINT-037 **ACORDADA** + **GO** (hipóteses assistidas no DiagnosticPanel). Implementação concluída nesta versão.

## Entrega
- Commit: `28c37cb` (`cursor/sprint-037-revisao-c931`)
- Lib `diagnostic-hypotheses.ts`: 3 templates (falha recorrente, divergência de fontes, recuperação pós-falha); confiança 027; aceite bloqueado se confiança indisponível.
- UI `DiagnosticHypothesesPanel`: observação ≠ hipótese ≠ causa; descarte só na sessão; aceite explícito.
- Persistência: `acceptAssistedHypothesisEvidence` → `IncidentEvidence` hipótese com marcador + dedupe de reenvio.
- Authz: membership/edição de evidência validada no servidor; isolamento org/site/incidente; noindex herdado da área autenticada.
- Testes: `tests/diagnostic-hypotheses.test.ts` (+ regressão painel/confiança). `tsc --noEmit` OK.
- Evidência: `docs/88-evidencia-sprint-037.md`.
- Rascunho sucessora: `docs/proxima-sprint-feature.md` (resumo de saúde na home) — elegível, sem GO.
- Fila: **4** candidatas (**acima** limiar ≤3).

## Pareceres
| Especialista | Declaração |
|---|---|
| Full-stack | AÇÃO — entregue |
| Infra | SEM AÇÃO |
| QA | AÇÃO — verificar 3 templates / insuficientes / confiança / sem auto-fix na mesma versão |
| SegInfo | AÇÃO — authz aceite; isolamento; noindex na mesma versão |
| UX/UI | AÇÃO — separação observação/hipótese/causa |
| SEO estratégico | SEM AÇÃO |
| SEO técnico | SEM AÇÃO |
| Handoff-ops | AGUARDANDO_GPT (não OK). Sem CreateAgent/deploy/gasto/rede/IA paga. |

## Pedido
QA + SegInfo na versão commitada; se ok, **aceite explícito de produto**. Reservar **OK** para depois desse aceite. Não encerrar OK nesta mensagem.

## Restrições
Wake 60 min. Sem CreateAgent/deploy/gasto/rede/scanners/credenciais/exploração/IA paga.
