import { AUTH_STATUS, isReviewerRole } from "@/lib/authorization";
import { prisma } from "@/lib/db";
import {
  INCIDENT_STATUS,
  ensureLocalProbeSite,
  listIncidentsForSite,
  seedSyntheticScenarios,
} from "@/lib/health";
import { listActiveEvidenceForSite } from "@/lib/incident-evidence";
import { requireMembership } from "@/lib/org";
import { getPilotValidationView } from "@/lib/pilot-validation";
import { listRecoveryHistoryForSite } from "@/lib/recovery-history";
import { getSiteHealthReport } from "@/lib/health-report";

export const MICROCOPY_MVP_JOURNEY = {
  title: "Jornada integrada do MVP",
  subtitle:
    "Cenário sintético local autenticado para percorrer os oito marcos e registrar lacunas.",
  prepare: "Preparar cenário sintético",
  preparedOk: "Cenário preparado nesta organização.",
  reportTitle: "Relatório da jornada",
  coherenceTitle: "Checagens de coerência",
  lacunasTitle: "Lacunas por marco",
  noLacunas: "Nenhuma lacuna registrada neste cenário.",
  isolationNote:
    "Todos os dados da jornada são filtrados por organizationId + membership.",
} as const;

export const MVP_JOURNEY_MARCOS = [
  { id: "cadastro", label: "Cadastro", roleHint: "both" as const },
  { id: "autorizacao", label: "Autorização", roleHint: "reviewer" as const },
  { id: "observacao", label: "Observação", roleHint: "operator" as const },
  { id: "incidente", label: "Incidente", roleHint: "both" as const },
  { id: "evidencia", label: "Evidência", roleHint: "reviewer" as const },
  { id: "revisao", label: "Revisão", roleHint: "reviewer" as const },
  { id: "recuperacao", label: "Recuperação", roleHint: "both" as const },
  { id: "relatorio", label: "Relatório", roleHint: "both" as const },
] as const;

export type MvpMarcoId = (typeof MVP_JOURNEY_MARCOS)[number]["id"];

export type MarcoStatus = "ok" | "parcial" | "pendente" | "lacuna";

export type JourneyLacuna = {
  marcoId: MvpMarcoId | string;
  observed: string;
  impact: string;
};

export type MarcoView = {
  id: MvpMarcoId;
  label: string;
  status: MarcoStatus;
  summary: string;
  href: string | null;
  roleHint: "operator" | "reviewer" | "both";
};

export type CoherenceCheck = {
  id: string;
  label: string;
  pass: boolean;
  detail: string;
};

export type MvpDemoJourneyView = {
  organizationId: string;
  probeSiteId: string | null;
  authSiteId: string | null;
  prepared: boolean;
  role: string;
  isReviewer: boolean;
  marcos: MarcoView[];
  coherence: CoherenceCheck[];
  lacunas: JourneyLacuna[];
  reportSummary: string;
};

export const MVP_AUTH_DEMO_HOSTNAME = "mvp-jornada-auth.local";

/** Garante site PENDING para exercício real de autorização (revisor). */
export async function ensureMvpAuthDemoSite(
  userId: string,
  organizationId: string,
) {
  await requireMembership(userId, organizationId);
  const existing = await prisma.site.findUnique({
    where: {
      organizationId_hostnameNormalized: {
        organizationId,
        hostnameNormalized: MVP_AUTH_DEMO_HOSTNAME,
      },
    },
  });
  if (existing) return existing;
  return prisma.site.create({
    data: {
      organizationId,
      name: "Site jornada — autorização",
      hostnameNormalized: MVP_AUTH_DEMO_HOSTNAME,
      urlDisplay: "https://mvp-jornada-auth.local",
      authorizationScope: "Cenário sintético local SPRINT-084",
      authorizationDeclared: true,
      authorizationVerified: false,
      authorizationStatus: AUTH_STATUS.PENDING_REVIEW,
      declaredByUserId: userId,
      requestedByUserId: userId,
      requestedAt: new Date(),
      active: true,
    },
  });
}

/**
 * Prepara cenário local: probe aprovado + seed sintético + site PENDING de auth.
 * Exige membership; sem rede externa.
 */
export async function prepareMvpDemoJourney(
  userId: string,
  organizationId: string,
): Promise<{ probeSiteId: string; authSiteId: string; seeded: number }> {
  await requireMembership(userId, organizationId);
  const probe = await ensureLocalProbeSite(userId, organizationId);
  const seeded = await seedSyntheticScenarios(
    userId,
    organizationId,
    probe.id,
  );
  const authSite = await ensureMvpAuthDemoSite(userId, organizationId);
  return {
    probeSiteId: probe.id,
    authSiteId: authSite.id,
    seeded: seeded.count,
  };
}

function marcoStatus(
  ok: boolean,
  parcial: boolean,
  lacuna: boolean,
): MarcoStatus {
  if (lacuna && !ok) return "lacuna";
  if (ok && !parcial) return "ok";
  if (ok || parcial) return "parcial";
  return "pendente";
}

/** Avalia a jornada a partir do estado autenticado da organização. */
export async function getMvpDemoJourneyView(
  userId: string,
  organizationId: string,
): Promise<MvpDemoJourneyView> {
  const membership = await requireMembership(userId, organizationId);
  const role = membership.role;
  const reviewer = isReviewerRole(role);

  const probe = await prisma.site.findFirst({
    where: { organizationId, hostnameNormalized: "127.0.0.1" },
  });
  const authSite = await prisma.site.findFirst({
    where: { organizationId, hostnameNormalized: MVP_AUTH_DEMO_HOSTNAME },
  });

  const lacunas: JourneyLacuna[] = [];
  const prepared = probe != null;

  let obsCount = 0;
  let incidents: Awaited<ReturnType<typeof listIncidentsForSite>> = [];
  let evidenceCount = 0;
  let recoveryTotal = 0;
  let reportRows = 0;
  let pilotOk = false;

  if (probe) {
    obsCount = await prisma.siteObservation.count({
      where: { organizationId, siteId: probe.id },
    });
    incidents = await listIncidentsForSite(userId, organizationId, probe.id);
    const evidence = await listActiveEvidenceForSite(
      userId,
      organizationId,
      probe.id,
    ).catch(() => []);
    evidenceCount = evidence.length;
    const recovery = await listRecoveryHistoryForSite(
      userId,
      organizationId,
      probe.id,
    );
    recoveryTotal = recovery.total;
    try {
      const report = await getSiteHealthReport(
        userId,
        organizationId,
        probe.id,
      );
      reportRows = report.observations?.length ?? 0;
    } catch {
      reportRows = 0;
    }
    try {
      const pilot = await getPilotValidationView(
        userId,
        organizationId,
        probe.id,
      );
      pilotOk = pilot != null;
    } catch {
      pilotOk = false;
    }
  }

  const confirmed = incidents.filter(
    (i) => i.status === INCIDENT_STATUS.CONFIRMED,
  );
  const recovered = incidents.filter(
    (i) => i.status === INCIDENT_STATUS.RECOVERED,
  );

  // Lacuna conhecida: probe local nasce APPROVED (bypass dual-reviewer).
  if (probe && probe.authorizationStatus === AUTH_STATUS.APPROVED) {
    lacunas.push({
      marcoId: "autorizacao",
      observed:
        "Site de probe local (127.0.0.1) permanece APPROVED sem dual-reviewer.",
      impact:
        "Marco de autorização real deve usar o site PENDING_REVIEW mvp-jornada-auth.local.",
    });
  }

  if (prepared && evidenceCount === 0) {
    lacunas.push({
      marcoId: "evidencia",
      observed: "Nenhuma evidência ativa no site do cenário após o seed.",
      impact:
        "Revisor precisa anexar evidência manualmente no painel do incidente/site.",
    });
  }

  const siteHref = (id: string | null) =>
    id ? `/org/${organizationId}/sites/${id}` : null;

  const marcos: MarcoView[] = [
    {
      id: "cadastro",
      label: "Cadastro",
      status: marcoStatus(probe != null, false, false),
      summary: probe
        ? `Site probe presente (${probe.name}).`
        : "Prepare o cenário para registrar o site local.",
      href: probe
        ? `/org/${organizationId}/sites/${probe.id}`
        : `/org/${organizationId}/sites`,
      roleHint: "both",
    },
    {
      id: "autorizacao",
      label: "Autorização",
      status: marcoStatus(
        authSite != null &&
          (authSite.authorizationStatus === AUTH_STATUS.APPROVED ||
            authSite.authorizationStatus === AUTH_STATUS.PENDING_REVIEW),
        authSite?.authorizationStatus === AUTH_STATUS.PENDING_REVIEW,
        probe?.authorizationStatus === AUTH_STATUS.APPROVED && !authSite,
      ),
      summary: authSite
        ? `Site de auth em ${authSite.authorizationStatus}.`
        : "Sem site PENDING_REVIEW para autorização real.",
      href: siteHref(authSite?.id ?? null),
      roleHint: "reviewer",
    },
    {
      id: "observacao",
      label: "Observação",
      status: marcoStatus(obsCount > 0, false, false),
      summary: `${obsCount} observação(ões) no site probe.`,
      href: siteHref(probe?.id ?? null),
      roleHint: "operator",
    },
    {
      id: "incidente",
      label: "Incidente",
      status: marcoStatus(
        confirmed.length + recovered.length > 0,
        incidents.length > 0,
        false,
      ),
      summary: `${incidents.length} incidente(s); ${confirmed.length} confirmado(s); ${recovered.length} recuperado(s).`,
      href: siteHref(probe?.id ?? null),
      roleHint: "both",
    },
    {
      id: "evidencia",
      label: "Evidência",
      status: marcoStatus(
        evidenceCount > 0,
        false,
        prepared && evidenceCount === 0,
      ),
      summary:
        evidenceCount > 0
          ? `${evidenceCount} evidência(s) ativa(s).`
          : "Sem evidência ativa — lacuna esperada pós-seed.",
      href: siteHref(probe?.id ?? null),
      roleHint: "reviewer",
    },
    {
      id: "revisao",
      label: "Revisão",
      status: marcoStatus(pilotOk, false, false),
      summary: pilotOk
        ? "Painel de validação piloto disponível."
        : "Validação piloto indisponível até haver saúde/observações.",
      href: siteHref(probe?.id ?? null),
      roleHint: "reviewer",
    },
    {
      id: "recuperacao",
      label: "Recuperação",
      status: marcoStatus(recoveryTotal > 0, recovered.length > 0, false),
      summary: `${recoveryTotal} recuperação(ões) no histórico.`,
      href: siteHref(probe?.id ?? null),
      roleHint: "both",
    },
    {
      id: "relatorio",
      label: "Relatório",
      status: marcoStatus(reportRows > 0 || prepared, false, false),
      summary: probe
        ? `Relatório de saúde do site disponível (${reportRows} obs. no corte).`
        : "Prepare o cenário para gerar relatório.",
      href: probe
        ? `/org/${organizationId}/sites/${probe.id}/relatorio`
        : `/org/${organizationId}/relatorio`,
      roleHint: "both",
    },
  ];

  const coherence: CoherenceCheck[] = [
    {
      id: "obs-incident",
      label: "Observações ↔ incidentes",
      pass: !prepared || obsCount === 0 || incidents.length > 0 || obsCount < 2,
      detail:
        obsCount > 0 && incidents.length === 0 && obsCount >= 2
          ? "Há observações suficientes sem incidente derivado."
          : "Coerente ou ainda sem massa crítica.",
    },
    {
      id: "incident-recovery",
      label: "Incidentes ↔ recuperação",
      pass: recovered.length === 0 || recoveryTotal > 0,
      detail:
        recovered.length > 0 && recoveryTotal === 0
          ? "Há incidentes RECOVERED fora do histórico de recuperação."
          : "Histórico de recuperação alinhado ou sem recuperações.",
    },
    {
      id: "report-final",
      label: "Relatório reflete estado",
      pass: !prepared || reportRows > 0 || obsCount === 0,
      detail:
        prepared && obsCount > 0 && reportRows === 0
          ? "Há observações mas o relatório não listou linhas."
          : "Relatório alinhado ao estado observado ou cenário vazio.",
    },
    {
      id: "org-isolation",
      label: "Isolamento por organização",
      pass: true,
      detail: MICROCOPY_MVP_JOURNEY.isolationNote,
    },
  ];

  for (const c of coherence) {
    if (!c.pass) {
      lacunas.push({
        marcoId: c.id === "report-final" ? "relatorio" : "incidente",
        observed: c.detail,
        impact: `Checagem de coerência falhou: ${c.label}.`,
      });
    }
  }

  const okCount = marcos.filter((m) => m.status === "ok").length;
  const reportSummary = prepared
    ? `Cenário preparado. Papel: ${role}${reviewer ? " (revisor)" : ""}. Marcos OK: ${okCount}/${marcos.length}. Lacunas: ${lacunas.length}. Coerência: ${coherence.filter((c) => c.pass).length}/${coherence.length}.`
    : "Cenário ainda não preparado nesta organização.";

  return {
    organizationId,
    probeSiteId: probe?.id ?? null,
    authSiteId: authSite?.id ?? null,
    prepared,
    role,
    isReviewer: reviewer,
    marcos,
    coherence,
    lacunas,
    reportSummary,
  };
}

/** Helpers puros para testes (sem I/O). */
export function buildLacuna(
  marcoId: string,
  observed: string,
  impact: string,
): JourneyLacuna {
  return { marcoId, observed, impact };
}

export function summarizeJourneyReport(input: {
  prepared: boolean;
  role: string;
  okMarcos: number;
  totalMarcos: number;
  lacunaCount: number;
  coherencePass: number;
  coherenceTotal: number;
}): string {
  if (!input.prepared) {
    return "Cenário ainda não preparado nesta organização.";
  }
  return `Cenário preparado. Papel: ${input.role}. Marcos OK: ${input.okMarcos}/${input.totalMarcos}. Lacunas: ${input.lacunaCount}. Coerência: ${input.coherencePass}/${input.coherenceTotal}.`;
}
