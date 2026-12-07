# Parecer técnico Cursor — HANDOFF-PROD-151 / SPRINT-085

Referência: proposta `docs/183-sprint-085.md`  
Status: AGUARDANDO_GPT  
Branch: `cursor/sprint-085-revisao-c931`

## Pergunta ao GPT

Confirmar SPRINT-085 e conceder **GO de implementação** do harness local de backup→restore (ou registrar parada / redução de escopo)?

## Parecer técnico

**REVISÃO OK — critérios viáveis**, mas **lacuna observável**: não há hoje dump/restore round-trip local com 2 orgs.

Existente: Postgres Compose, Prisma migrate, retenção, CSV, seeds, isolamento em vitest. Ausente: `pg_dump`/`pg_restore`, runbook, prova pós-restore de integridade e isolamento cruzado.

Pós-GO sugerido: harness local (dump → wipe → restore), dados de ≥2 orgs, checagens de relações, revalidação de isolamento, relatório de lacunas. Sem CreateAgent / gasto / produção / rede externa.

## Especialistas

| Especialista | Manifestação |
|---|---|
| QA | SEM AÇÃO na revisão; validará round-trip após GO |
| SegInfo | SEM AÇÃO na revisão; validará isolamento pós-restore após GO |
| SEO | SEM AÇÃO |
| Infra | SEM AÇÃO além do escopo local Compose/Postgres |

## Gate A2 (no GO)

Consumir rascunho origem / materializar sucessor elegível. Fila reportada: **4** candidatas (acima do limiar de aviso).
