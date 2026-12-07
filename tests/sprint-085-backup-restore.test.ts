import { describe, expect, it } from "vitest";
import {
  BACKUP_SEED_EMAIL_A,
  BACKUP_SEED_EMAIL_B,
  BACKUP_SEED_ORG_A,
  BACKUP_SEED_ORG_B,
  MICROCOPY_BACKUP_RESTORE,
  buildLacuna,
  checkCrossOrgIsolation,
  compareFingerprints,
  lacunasFromFailedChecks,
  summarizeBackupRestoreReport,
  type BackupFingerprint,
} from "@/lib/local-backup-restore";

function sampleExpected(): BackupFingerprint {
  return {
    version: 1,
    capturedAt: "2026-12-07T00:00:00.000Z",
    totals: { organizations: 2, users: 2, sites: 2, memberships: 2 },
    orgs: [
      {
        name: BACKUP_SEED_ORG_A,
        siteCount: 1,
        membershipCount: 1,
        siteHostnames: ["backup-a.local.test"],
        memberEmails: [BACKUP_SEED_EMAIL_A],
      },
      {
        name: BACKUP_SEED_ORG_B,
        siteCount: 1,
        membershipCount: 1,
        siteHostnames: ["backup-b.local.test"],
        memberEmails: [BACKUP_SEED_EMAIL_B],
      },
    ],
  };
}

describe("SPRINT-085 backup/restore helpers", () => {
  it("compareFingerprints passa quando seed está intacto", () => {
    const expected = sampleExpected();
    const checks = compareFingerprints(expected, expected);
    expect(checks.every((c) => c.pass)).toBe(true);
  });

  it("compareFingerprints detecta org ausente", () => {
    const expected = sampleExpected();
    const actual = {
      ...expected,
      orgs: [expected.orgs[0]],
      totals: { ...expected.totals, organizations: 1 },
    };
    const checks = compareFingerprints(expected, actual);
    expect(checks.some((c) => !c.pass && c.id.includes("Org B"))).toBe(true);
  });

  it("checkCrossOrgIsolation falha se membership cruzada", () => {
    const fp = sampleExpected();
    fp.orgs[0].memberEmails.push(BACKUP_SEED_EMAIL_B);
    const checks = checkCrossOrgIsolation(fp);
    expect(checks.some((c) => c.id === "isolation-a-excludes-b" && !c.pass)).toBe(
      true,
    );
  });

  it("lacunas e resumo", () => {
    const lacuna = buildLacuna("3-isolamento", "cruzado", "risco");
    expect(lacuna.criterion).toBe("3-isolamento");
    const failed = lacunasFromFailedChecks([
      { id: "isolation-x", pass: false, detail: "vazou" },
    ]);
    expect(failed[0].criterion).toBe("3-isolamento");
    expect(
      summarizeBackupRestoreReport({
        dumpOk: true,
        restoreOk: true,
        checksPass: 5,
        checksTotal: 5,
        lacunaCount: 0,
      }),
    ).toContain("lacunas=0");
    expect(MICROCOPY_BACKUP_RESTORE.disposableOnly).toContain("restore-harness");
  });
});
