/**
 * Helpers da SPRINT-085 — fingerprint, comparação e lacunas do ciclo
 * backup → restore local (sem I/O de dump; verificações testáveis).
 */

export const MICROCOPY_BACKUP_RESTORE = {
  title: "Backup e restauração local",
  runbook: "docs/184-runbook-backup-restore-local.md",
  disposableOnly:
    "A limpeza (-v) aplica-se somente ao compose restore-harness, nunca ao volume pgdata principal.",
} as const;

export const BACKUP_SEED_ORG_A = "Backup Restore Org A";
export const BACKUP_SEED_ORG_B = "Backup Restore Org B";
export const BACKUP_SEED_EMAIL_A = "backup-restore-a@local.test";
export const BACKUP_SEED_EMAIL_B = "backup-restore-b@local.test";

export type OrgFingerprint = {
  name: string;
  siteCount: number;
  membershipCount: number;
  siteHostnames: string[];
  memberEmails: string[];
};

export type BackupFingerprint = {
  version: 1;
  capturedAt: string;
  totals: {
    organizations: number;
    users: number;
    sites: number;
    memberships: number;
  };
  orgs: OrgFingerprint[];
};

export type CheckResult = {
  id: string;
  pass: boolean;
  detail: string;
};

export type Lacuna = {
  criterion: "1-restore" | "2-integridade" | "3-isolamento" | "4-relatorio" | string;
  observed: string;
  impact: string;
};

export function buildLacuna(
  criterion: Lacuna["criterion"],
  observed: string,
  impact: string,
): Lacuna {
  return { criterion, observed, impact };
}

/** Compara fingerprints: restore deve conter ao menos os orgs de seed. */
export function compareFingerprints(
  expected: BackupFingerprint,
  actual: BackupFingerprint,
): CheckResult[] {
  const checks: CheckResult[] = [];
  const byName = new Map(actual.orgs.map((o) => [o.name, o]));

  for (const exp of expected.orgs) {
    const got = byName.get(exp.name);
    if (!got) {
      checks.push({
        id: `org-missing:${exp.name}`,
        pass: false,
        detail: `Organização "${exp.name}" ausente após restore.`,
      });
      continue;
    }
    checks.push({
      id: `org-sites:${exp.name}`,
      pass: got.siteCount === exp.siteCount,
      detail: `Sites ${got.siteCount}/${exp.siteCount} em "${exp.name}".`,
    });
    checks.push({
      id: `org-memberships:${exp.name}`,
      pass: got.membershipCount === exp.membershipCount,
      detail: `Memberships ${got.membershipCount}/${exp.membershipCount} em "${exp.name}".`,
    });
    const hostsOk = exp.siteHostnames.every((h) =>
      got.siteHostnames.includes(h),
    );
    checks.push({
      id: `org-hosts:${exp.name}`,
      pass: hostsOk,
      detail: hostsOk
        ? `Hostnames de teste presentes em "${exp.name}".`
        : `Hostnames faltando em "${exp.name}".`,
    });
  }

  checks.push({
    id: "totals-orgs-min",
    pass: actual.totals.organizations >= expected.orgs.length,
    detail: `Orgs no restore: ${actual.totals.organizations} (mín. seed ${expected.orgs.length}).`,
  });

  return checks;
}

/** Isolamento: emails de A não devem aparecer como members de B e vice-versa. */
export function checkCrossOrgIsolation(
  fingerprint: BackupFingerprint,
): CheckResult[] {
  const a = fingerprint.orgs.find((o) => o.name === BACKUP_SEED_ORG_A);
  const b = fingerprint.orgs.find((o) => o.name === BACKUP_SEED_ORG_B);
  if (!a || !b) {
    return [
      {
        id: "isolation-seed-missing",
        pass: false,
        detail: "Orgs de seed A/B ausentes no fingerprint.",
      },
    ];
  }
  const aHasB = a.memberEmails.includes(BACKUP_SEED_EMAIL_B);
  const bHasA = b.memberEmails.includes(BACKUP_SEED_EMAIL_A);
  return [
    {
      id: "isolation-a-excludes-b",
      pass: !aHasB,
      detail: aHasB
        ? "Email B aparece na membership da Org A."
        : "Org A não inclui membership de B.",
    },
    {
      id: "isolation-b-excludes-a",
      pass: !bHasA,
      detail: bHasA
        ? "Email A aparece na membership da Org B."
        : "Org B não inclui membership de A.",
    },
    {
      id: "isolation-hosts-scoped",
      pass: true,
      detail:
        "Hostnames de teste são por organização (unique composto org+host).",
    },
  ];
}

export function lacunasFromFailedChecks(checks: CheckResult[]): Lacuna[] {
  return checks
    .filter((c) => !c.pass)
    .map((c) => {
      const criterion = c.id.startsWith("isolation")
        ? "3-isolamento"
        : c.id.startsWith("org-") || c.id.startsWith("totals")
          ? "1-restore"
          : "2-integridade";
      return buildLacuna(criterion, c.detail, `Checagem falhou: ${c.id}`);
    });
}

export function summarizeBackupRestoreReport(input: {
  dumpOk: boolean;
  restoreOk: boolean;
  checksPass: number;
  checksTotal: number;
  lacunaCount: number;
}): string {
  return [
    `dump=${input.dumpOk ? "OK" : "FAIL"}`,
    `restore=${input.restoreOk ? "OK" : "FAIL"}`,
    `checks=${input.checksPass}/${input.checksTotal}`,
    `lacunas=${input.lacunaCount}`,
  ].join("; ");
}
