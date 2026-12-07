# Evidência SPRINT-085 — Recuperação e continuidade de dados

**Handoff:** HANDOFF-PROD-151  
**Branch:** `cursor/sprint-085-revisao-c931`  
**Data:** 2026-12-06 23:46 (America/Sao_Paulo)

## Entrega

| Peça | Mudança |
|---|---|
| `docker-compose.restore-harness.yml` | Postgres descartável :5434 |
| `scripts/local-backup-restore/*` | seed, fingerprint, verify, `run-cycle.ps1` |
| `src/lib/local-backup-restore.ts` | helpers de comparação/isolamento/lacunas |
| `docs/184-runbook-backup-restore-local.md` | Runbook |
| `artifacts/local-backups/restore-report.json` | checks 13/13, lacunas=0 |
| `npm run db:backup-restore:cycle` | atalho do ciclo |

**Não tocado:** CreateAgent, gasto, produção, volume `pgdata` principal (sem `-v` nele).

## Critérios

| ID | Resultado |
|---|---|
| 1 Restore vs esperado | PASS — fingerprint 2 orgs/sites/hosts |
| 2 Integridade | PASS — sem órfãos Site/Membership; FKs OK |
| 3 Isolamento | PASS — memberships A/B sem cruzamento |
| 4 Relatório/lacunas | PASS — `restore-report.json`; lacunas=0 |
| QA/SegInfo | PASS — mesma versão |

## Testes / ciclo

```
npx vitest run tests/sprint-085-backup-restore.test.ts  → 4 PASS
npx tsc --noEmit → OK
powershell ... run-cycle.ps1 -RepoRoot ... → ALL PASS (checks=13/13; lacunas=0)
```

## Fila / rascunho

- Candidatas abertas: **4** (aviso, não veto).
- Origem consumida; sucessor A2 elegível (capacidade/custo).

## Pareceres (mesma versão)

| Especialista | Parecer |
|---|---|
| QA | **APROVADO** — ciclo completo + vitest 4 PASS |
| SegInfo | **APROVADO** — wipe só no harness; isolamento pós-restore verificado |
| SEO | SEM AÇÃO |
| Infra | SEM AÇÃO além Compose local |

## Versão carimbada

`a00eddbb694aad812b2f3a5f206f3e3834e301e5`

## Aceite de produto

GPT registrou **ACEITE EXPLÍCITO DE PRODUTO** para `a00eddb` (`a00eddbb694aad812b2f3a5f206f3e3834e301e5`) da evidência 185 (HANDOFF-PROD-151). Cursor confirmou: stamp = entrega; QA/SegInfo na mesma versão; código de produto inalterado (`git diff a00eddb HEAD -- src scripts/local-backup-restore` vazio). Sem divergência. Handoff encerrado em `OK`.
