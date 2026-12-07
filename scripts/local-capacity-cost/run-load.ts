/**
 * Carga sintética local SPRINT-086: N× SELECT 1 no Postgres + métricas de processo.
 * Sem rede externa, sem gasto.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { PrismaClient } from "@prisma/client";
import {
  MICROCOPY_CAPACITY_COST,
  buildLoadMetrics,
  compareToDocumentedPremises,
  lacunasFromComparisons,
  summarizeCapacityReport,
} from "../../src/lib/local-capacity-cost";

const prisma = new PrismaClient();

async function oneOp(): Promise<void> {
  await prisma.$queryRaw`SELECT 1`;
}

async function main() {
  const iterations = Math.max(
    1,
    Number.parseInt(process.env.CAPACITY_ITERATIONS ?? "400", 10) || 400,
  );
  const out =
    process.argv[2] ??
    "artifacts/local-capacity/capacity-report.json";

  // warm-up
  await oneOp();

  const latenciesMs: number[] = [];
  const cpu0 = process.cpuUsage();
  const t0 = process.hrtime.bigint();

  for (let i = 0; i < iterations; i++) {
    const a = process.hrtime.bigint();
    await oneOp();
    const b = process.hrtime.bigint();
    latenciesMs.push(Number(b - a) / 1e6);
  }

  const t1 = process.hrtime.bigint();
  const cpu1 = process.cpuUsage(cpu0);
  const durationMs = Number(t1 - t0) / 1e6;
  const memory = process.memoryUsage();

  const metrics = buildLoadMetrics({
    durationMs,
    latenciesMs,
    cpuUserUs: cpu1.user,
    cpuSystemUs: cpu1.system,
    memory,
    iterations,
  });

  const comparisons = compareToDocumentedPremises(metrics);
  const lacunas = lacunasFromComparisons(comparisons);
  const summary = summarizeCapacityReport({
    throughputOpsPerSec: metrics.throughputOpsPerSec,
    comparisons,
    lacunaCount: lacunas.length,
  });

  const report = {
    title: MICROCOPY_CAPACITY_COST.title,
    isolationNote: MICROCOPY_CAPACITY_COST.isolation,
    capturedAt: new Date().toISOString(),
    environment: {
      node: process.version,
      platform: process.platform,
      databaseUrlHost: (() => {
        try {
          const u = new URL(
            (process.env.DATABASE_URL ?? "").replace(
              /^postgresql:/,
              "http:",
            ),
          );
          return `${u.hostname}:${u.port || "5432"}`;
        } catch {
          return "unknown";
        }
      })(),
    },
    metrics,
    comparisons,
    lacunas,
    summary,
    passIsolation: metrics.conditions.isolatedLocal && !metrics.conditions.networkExternal && !metrics.conditions.spend,
  };

  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(report, null, 2), "utf8");
  console.log(JSON.stringify({ ok: true, summary, out, lacunas: lacunas.length }));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
