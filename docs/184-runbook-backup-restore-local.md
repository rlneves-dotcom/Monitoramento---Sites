# Runbook — backup e restauração local (SPRINT-085)

## Objetivo

Ciclo reproduzível em Postgres via Compose: `pg_dump` → limpeza de instância **descartável** → `pg_restore` → verificação de integridade e isolamento entre ≥2 organizações de teste.

## Pré-requisitos

- Docker com o DB principal no ar: `docker compose up -d` (porta **5433**, volume `pgdata`)
- Node/npm no repositório
- **Não** usar `down -v` no `docker-compose.yml` principal durante este ciclo

## Comando único

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/local-backup-restore/run-cycle.ps1
```

Equivale a `npm run db:backup-restore:cycle`.

## O que o ciclo faz

1. Semear duas orgs (`Backup Restore Org A/B`) no DB principal
2. Gravar fingerprint esperado em `artifacts/local-backups/expected-fingerprint.json`
3. `pg_dump -Fc` no container `monitoramento-sites-db`
4. `docker compose -p monitoramento-restore-harness -f docker-compose.restore-harness.yml down -v` (**só** o harness)
5. Sobe harness na porta **5434** e restaura o dump
6. Verifica restore + FKs + isolamento cruzado → `artifacts/local-backups/restore-report.json`
7. Derruba o harness com `-v` novamente

## Segurança operacional

- Limpeza `-v` **somente** em `docker-compose.restore-harness.yml` (`pgdata_restore_harness`)
- Credenciais iguais às do `.env.example` (ambiente local de teste)
- Sem rede externa, CreateAgent, gasto ou produção

## Artefatos

| Arquivo | Conteúdo |
|---|---|
| `artifacts/local-backups/sprint-085-local.dump` | Dump custom (`pg_dump -Fc`) |
| `artifacts/local-backups/expected-fingerprint.json` | Estado esperado pré-dump |
| `artifacts/local-backups/restore-report.json` | Checks + lacunas |

## Lacunas conhecidas / limites

- O dump é da base inteira do ambiente local (não seletivo por org)
- `pg_restore` pode emitir avisos; o script valida presença de `Organization`
- Isolamento pós-restore é verificado via fingerprint de memberships (não via HTTP)
