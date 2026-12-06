import { describe, expect, it } from "vitest";
import { APP_LOG_RETENTION_DAYS } from "@/lib/app-log-import";
import { OBSERVATION_RETENTION } from "@/lib/health";
import { INCIDENT_EVIDENCE_RETENTION_POLICY } from "@/lib/incident-evidence";
import {
  MICROCOPY_RETENTION,
  getEffectiveRetentionPolicy,
} from "@/lib/retention-policy";
import { VERSION_DEPLOY_RETENTION_DAYS } from "@/lib/version-deploy-context";

describe("effective retention policy", () => {
  it("expõe os quatro valores vigentes do GO (somente leitura)", () => {
    const policy = getEffectiveRetentionPolicy();
    expect(policy.configurable).toBe(false);
    expect(policy.sameForAllOrgs).toBe(true);
    expect(policy.rules).toHaveLength(4);

    const byId = Object.fromEntries(policy.rules.map((r) => [r.id, r]));
    expect(byId.observations.valueLabel).toBe(
      `${OBSERVATION_RETENTION} registros`,
    );
    expect(OBSERVATION_RETENTION).toBe(100);
    expect(byId.app_logs.valueLabel).toBe(`${APP_LOG_RETENTION_DAYS} dias`);
    expect(APP_LOG_RETENTION_DAYS).toBe(30);
    expect(byId.version_deploy.valueLabel).toBe(
      `${VERSION_DEPLOY_RETENTION_DAYS} dias`,
    );
    expect(VERSION_DEPLOY_RETENTION_DAYS).toBe(90);
    expect(byId.evidences.valueLabel).toBe(INCIDENT_EVIDENCE_RETENTION_POLICY);
    expect(byId.evidences.kind).toBe("LIFECYCLE");
  });

  it("distingue quantidade, prazo e ciclo de vida na microcopy", () => {
    expect(MICROCOPY_RETENTION.kindQuantity).toMatch(/quantidade/i);
    expect(MICROCOPY_RETENTION.kindDays).toMatch(/dias/i);
    expect(MICROCOPY_RETENTION.kindLifecycle).toMatch(/ciclo/i);
    expect(MICROCOPY_RETENTION.hint).toMatch(/não altera prazos/i);
    expect(MICROCOPY_RETENTION.ownerOnly).toMatch(/Somente o owner/i);
  });
});
