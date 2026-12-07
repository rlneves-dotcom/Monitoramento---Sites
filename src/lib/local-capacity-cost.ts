/**
 * Premissas documentadas + comparação de medições locais (SPRINT-086).
 * Fontes: docs/02-planos-e-financas.md, docs/06-dimensionamento-infraestrutura.md.
 */

export const MICROCOPY_CAPACITY_COST = {
  title: "Capacidade e custo local",
  isolation:
    "Medição restrita a processos e Postgres locais; sem rede externa, deploy ou gasto.",
} as const;

/** Premissas explícitas extraídas da documentação (hipóteses, não valores medidos). */
export const DOCUMENTED_PREMISES = {
  cx23Vcpu: { value: 2, unit: "vCPU", source: "docs/06 §2 / docs/02" },
  cx23RamGb: { value: 4, unit: "GB", source: "docs/06 §2 / docs/02" },
  checksPerSitePerMonth: {
    value: 8640,
    unit: "checks/site/mês",
    source: "docs/02 (5 min × 30 d)",
  },
  theoreticalChecksPerSec_100payers_base: {
    value: 1.65,
    unit: "checks/s (média teórica)",
    source: "docs/06 §4 cenário base 100 pagantes",
  },
  theoreticalChecksPerSec_100payers_stress: {
    value: 16.5,
    unit: "checks/s (média teórica)",
    source: "docs/06 §4 estresse 100 pagantes",
  },
  cpuRamExpansionTriggerPct: {
    value: 70,
    unit: "% uso sustentado",
    source: "docs/06 §7 gatilho preliminar",
  },
  investigationCostBrlHypothesis: {
    value: 2,
    unit: "R$/investigação",
    source: "docs/02 / docs/06 §3",
  },
  mvpFixedBudgetBrl: {
    value: 105,
    unit: "R$/mês",
    source: "docs/02 / docs/06 §2",
  },
} as const;

export type LoadMetrics = {
  durationMs: number;
  operations: number;
  throughputOpsPerSec: number;
  latencyMs: { min: number; p50: number; p95: number; max: number; mean: number };
  cpu: { userMs: number; systemMs: number; totalMs: number };
  memory: {
    rssBytes: number;
    heapUsedBytes: number;
    heapTotalBytes: number;
    externalBytes: number;
  };
  conditions: {
    iterations: number;
    workPerOp: "db_select1" | string;
    isolatedLocal: boolean;
    networkExternal: boolean;
    spend: boolean;
  };
};

export type PremiseComparison = {
  premiseId: keyof typeof DOCUMENTED_PREMISES | string;
  premiseValue: number;
  premiseUnit: string;
  measuredNote: string;
  status: "verified_local" | "partial" | "not_verifiable_local";
  deltaNote: string;
};

export type CapacityLacuna = {
  id: string;
  observed: string;
  impact: string;
};

export function percentile(sortedAsc: number[], p: number): number {
  if (sortedAsc.length === 0) return 0;
  const idx = Math.min(
    sortedAsc.length - 1,
    Math.max(0, Math.ceil((p / 100) * sortedAsc.length) - 1),
  );
  return sortedAsc[idx]!;
}

export function summarizeLatencies(samplesMs: number[]): LoadMetrics["latencyMs"] {
  const sorted = [...samplesMs].sort((a, b) => a - b);
  const sum = sorted.reduce((a, b) => a + b, 0);
  return {
    min: sorted[0] ?? 0,
    p50: percentile(sorted, 50),
    p95: percentile(sorted, 95),
    max: sorted[sorted.length - 1] ?? 0,
    mean: sorted.length ? sum / sorted.length : 0,
  };
}

export function buildLoadMetrics(input: {
  durationMs: number;
  latenciesMs: number[];
  cpuUserUs: number;
  cpuSystemUs: number;
  memory: NodeJS.MemoryUsage;
  iterations: number;
}): LoadMetrics {
  const operations = input.latenciesMs.length;
  const throughputOpsPerSec =
    input.durationMs > 0 ? (operations * 1000) / input.durationMs : 0;
  return {
    durationMs: input.durationMs,
    operations,
    throughputOpsPerSec,
    latencyMs: summarizeLatencies(input.latenciesMs),
    cpu: {
      userMs: input.cpuUserUs / 1000,
      systemMs: input.cpuSystemUs / 1000,
      totalMs: (input.cpuUserUs + input.cpuSystemUs) / 1000,
    },
    memory: {
      rssBytes: input.memory.rss,
      heapUsedBytes: input.memory.heapUsed,
      heapTotalBytes: input.memory.heapTotal,
      externalBytes: input.memory.external,
    },
    conditions: {
      iterations: input.iterations,
      workPerOp: "db_select1",
      isolatedLocal: true,
      networkExternal: false,
      spend: false,
    },
  };
}

export function compareToDocumentedPremises(
  metrics: LoadMetrics,
): PremiseComparison[] {
  const ramGb = metrics.memory.rssBytes / (1024 * 1024 * 1024);
  const theoretical = DOCUMENTED_PREMISES.theoreticalChecksPerSec_100payers_base;
  const stress = DOCUMENTED_PREMISES.theoreticalChecksPerSec_100payers_stress;
  const cxRam = DOCUMENTED_PREMISES.cx23RamGb;
  const cxCpu = DOCUMENTED_PREMISES.cx23Vcpu;
  const inv = DOCUMENTED_PREMISES.investigationCostBrlHypothesis;
  const budget = DOCUMENTED_PREMISES.mvpFixedBudgetBrl;

  const vsBase =
    metrics.throughputOpsPerSec >= theoretical.value
      ? `Throughput local ${metrics.throughputOpsPerSec.toFixed(2)} ops/s ≥ ${theoretical.value} checks/s teórica.`
      : `Throughput local ${metrics.throughputOpsPerSec.toFixed(2)} ops/s < ${theoretical.value} checks/s teórica (carga sintética ≠ checagem de produção).`;

  return [
    {
      premiseId: "theoreticalChecksPerSec_100payers_base",
      premiseValue: theoretical.value,
      premiseUnit: theoretical.unit,
      measuredNote: `${metrics.throughputOpsPerSec.toFixed(2)} ops/s (SELECT 1 local)`,
      status: "partial",
      deltaNote: vsBase,
    },
    {
      premiseId: "theoreticalChecksPerSec_100payers_stress",
      premiseValue: stress.value,
      premiseUnit: stress.unit,
      measuredNote: `${metrics.throughputOpsPerSec.toFixed(2)} ops/s`,
      status: "partial",
      deltaNote:
        metrics.throughputOpsPerSec >= stress.value
          ? "Throughput local acima da média teórica de estresse (ainda não é prova de CX23 sob carga real)."
          : "Throughput da carga sintética abaixo da média teórica de estresse — esperado para amostra curta/SELECT 1.",
    },
    {
      premiseId: "cx23RamGb",
      premiseValue: cxRam.value,
      premiseUnit: cxRam.unit,
      measuredNote: `RSS processo ${ramGb.toFixed(3)} GB`,
      status: "partial",
      deltaNote: `Uso do processo de medição << ${cxRam.value} GB do CX23; não mede RAM do host completo.`,
    },
    {
      premiseId: "cx23Vcpu",
      premiseValue: cxCpu.value,
      premiseUnit: cxCpu.unit,
      measuredNote: `CPU processo user+system ${metrics.cpu.totalMs.toFixed(1)} ms na janela`,
      status: "partial",
      deltaNote: "CPU de processo Node, não saturação das 2 vCPU do CX23.",
    },
    {
      premiseId: "investigationCostBrlHypothesis",
      premiseValue: inv.value,
      premiseUnit: inv.unit,
      measuredNote: "não aplicável — sem IA/cloud nesta medição",
      status: "not_verifiable_local",
      deltaNote: "Premissa R$ 2/investigação depende de tokens/provedores externos.",
    },
    {
      premiseId: "mvpFixedBudgetBrl",
      premiseValue: budget.value,
      premiseUnit: budget.unit,
      measuredNote: "não aplicável — sem fatura Hetzner/Cloudflare nesta medição",
      status: "not_verifiable_local",
      deltaNote: "Orçamento R$ 105/mês e custos cloud não são verificáveis sem gasto externo.",
    },
  ];
}

export function lacunasFromComparisons(
  comparisons: PremiseComparison[],
): CapacityLacuna[] {
  const lacunas: CapacityLacuna[] = [];
  for (const c of comparisons) {
    if (c.status === "not_verifiable_local") {
      lacunas.push({
        id: `premise:${c.premiseId}`,
        observed: c.deltaNote,
        impact: "Premissa permanece hipótese documental até medição com dados reais/cloud.",
      });
    } else if (c.status === "partial") {
      lacunas.push({
        id: `partial:${c.premiseId}`,
        observed: c.deltaNote,
        impact: "Validação parcial — não substitui teste de capacidade no CX23 de produção.",
      });
    }
  }
  lacunas.push({
    id: "scope:cloudflare-hetzner",
    observed:
      "Workers, Browser Run, R2 e preços Hetzner não foram exercitados (escopo exclui rede/gasto).",
    impact: "Perguntas 4–7 do parecer em docs/06 §9 seguem abertas.",
  });
  return lacunas;
}

export function summarizeCapacityReport(input: {
  throughputOpsPerSec: number;
  comparisons: PremiseComparison[];
  lacunaCount: number;
}): string {
  const verified = input.comparisons.filter((c) => c.status === "verified_local").length;
  const partial = input.comparisons.filter((c) => c.status === "partial").length;
  const nv = input.comparisons.filter((c) => c.status === "not_verifiable_local").length;
  return `throughput=${input.throughputOpsPerSec.toFixed(2)}ops/s; premissas verified=${verified} partial=${partial} not_verifiable=${nv}; lacunas=${input.lacunaCount}`;
}
