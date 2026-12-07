import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { PrismaClient } from "@prisma/client";
import {
  BACKUP_SEED_ORG_A,
  BACKUP_SEED_ORG_B,
  checkCrossOrgIsolation,
  compareFingerprints,
  lacunasFromFailedChecks,
  summarizeBackupRestoreReport,
  type BackupFingerprint,
  type CheckResult,
} from "../../src/lib/local-backup-restore";

const prisma = new PrismaClient();

async function buildFingerprint(): Promise<BackupFingerprint> {
  const names = [BACKUP_SEED_ORG_A, BACKUP_SEED_ORG_B];
  const orgs = await prisma.organization.findMany({
    where: { name: { in: names } },
    include: {
      sites: { select: { hostnameNormalized: true, organizationId: true } },
      memberships: { include: { user: { select: { email: true } } } },
    },
  });

  const [organizations, users, sites, memberships] = await Promise.all([
    prisma.organization.count(),
    prisma.user.count(),
    prisma.site.count(),
    prisma.membership.count(),
  ]);

  return {
    version: 1,
    capturedAt: new Date().toISOString(),
    totals: { organizations, users, sites, memberships },
    orgs: orgs.map((o) => ({
      name: o.name,
      siteCount: o.sites.length,
      membershipCount: o.memberships.length,
      siteHostnames: o.sites.map((s) => s.hostnameNormalized).sort(),
      memberEmails: o.memberships.map((m) => m.user.email).sort(),
    })),
  };
}

async function integrityChecks(): Promise<CheckResult[]> {
  const orphanSites = await prisma.$queryRaw<{ c: bigint }[]>`
    SELECT COUNT(*)::bigint AS c FROM "Site" s
    LEFT JOIN "Organization" o ON o.id = s."organizationId"
    WHERE o.id IS NULL
  `;
  const orphanMemberships = await prisma.$queryRaw<{ c: bigint }[]>`
    SELECT COUNT(*)::bigint AS c FROM "Membership" m
    LEFT JOIN "Organization" o ON o.id = m."organizationId"
    LEFT JOIN "User" u ON u.id = m."userId"
    WHERE o.id IS NULL OR u.id IS NULL
  `;
  const siteOrgMatch = await prisma.$queryRaw<{ c: bigint }[]>`
    SELECT COUNT(*)::bigint AS c FROM "Site" s
    INNER JOIN "Organization" o ON o.id = s."organizationId"
  `;
  const siteTotal = await prisma.site.count();
  return [
    {
      id: "integrity-orphan-sites",
      pass: Number(orphanSites[0]?.c ?? 0) === 0,
      detail: `Sites órfãos: ${orphanSites[0]?.c ?? 0}`,
    },
    {
      id: "integrity-orphan-memberships",
      pass: Number(orphanMemberships[0]?.c ?? 0) === 0,
      detail: `Memberships órfãs: ${orphanMemberships[0]?.c ?? 0}`,
    },
    {
      id: "integrity-site-org-fk",
      pass: Number(siteOrgMatch[0]?.c ?? 0) === siteTotal,
      detail: `Sites com org válida: ${siteOrgMatch[0]?.c ?? 0}/${siteTotal}`,
    },
  ];
}

async function main() {
  const expectedPath = process.argv[2];
  const reportPath = process.argv[3];
  if (!expectedPath || !reportPath) {
    console.error(
      "Uso: tsx verify-restored.ts <expected.json> <report.json>",
    );
    process.exit(2);
  }

  const expected = JSON.parse(
    readFileSync(expectedPath, "utf8"),
  ) as BackupFingerprint;
  const actual = await buildFingerprint();
  const restoreChecks = compareFingerprints(expected, actual);
  const integrity = await integrityChecks();
  const isolation = checkCrossOrgIsolation(actual);
  const checks = [...restoreChecks, ...integrity, ...isolation];
  const lacunas = lacunasFromFailedChecks(checks);
  const passCount = checks.filter((c) => c.pass).length;
  const summary = summarizeBackupRestoreReport({
    dumpOk: true,
    restoreOk: true,
    checksPass: passCount,
    checksTotal: checks.length,
    lacunaCount: lacunas.length,
  });

  const report = {
    summary,
    expectedOrgs: expected.orgs.map((o) => o.name),
    actualOrgs: actual.orgs.map((o) => o.name),
    checks,
    lacunas,
    pass: lacunas.length === 0,
  };
  mkdirSync(dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf8");
  console.log(JSON.stringify({ ok: report.pass, summary, lacunas: lacunas.length }));
  if (!report.pass) process.exit(1);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
