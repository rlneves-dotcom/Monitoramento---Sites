# A5 — Avaliação Prisma (SPRINT-002)

**Data:** 2026-12-05 (America/Sao_Paulo)  
**Versão em uso:** `prisma` / `@prisma/client` `^6.5.0` (major 6)

## Conclusão

**Não constitui dívida efetiva bloqueante nesta sprint.** Permanecer em **Prisma 6.x**. Atualização major (7+) **fora do caminho crítico** até haver bug, CVE, quebra de suporte ou requisito de feature que só exista no major novo.

## Evidência da avaliação

| Aspecto | Achado |
|---|---|
| Compatibilidade | Stack atual (Next 15.5.29, Node via projeto local) estável com Prisma 6 |
| Migrações | `prisma/migrations` aplica sem erro no Postgres 16 local (Compose :5433) |
| Dívida residual Sprint 001 | Item era “avaliar major depois”, não “obrigatório corrigir” |
| Risco de major agora | Regressão de migrate/client/geração sem ganho funcional para A1–A4 |

## Momento/condição para upgrade

Atualizar major somente se:

1. CVE ou bug corrigido só no major seguinte; ou
2. Feature necessária ao produto dependente do major; ou
3. Suporte oficial ao major 6 encerrado e SegInfo/Infra exigirem migração.

Registrar então decisão fundamentada em nova evidência de sprint, com regressão A1–A6 na mesma versão.
