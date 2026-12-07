import { describe, expect, it } from "vitest";
import {
  MICROCOPY_VERSION_DEPLOY,
  NEARBY_DEPLOY_WINDOW_MS,
  NOTES_MAX,
  VERSION_DEPLOY_MAX_ACTIVE_PER_SITE,
  VERSION_DEPLOY_RETENTION_DAYS,
  VERSION_DEPLOY_SOURCE_MANUAL,
  VERSION_LABEL_MAX,
  isActiveDeployRecord,
  isExpiredDeploy,
  parseDeployTimezone,
  parseDeployedAtWithTimezone,
  selectNearbyDeploysForIncident,
  validateNotes,
  validateVersionLabel,
} from "@/lib/version-deploy-context";
import type { SiteVersionDeployContext } from "@prisma/client";

function stubDeploy(
  partial: Partial<SiteVersionDeployContext> & {
    id: string;
    deployedAt: Date;
  },
): SiteVersionDeployContext {
  return {
    organizationId: "org1",
    siteId: "site1",
    versionLabel: "v1",
    notes: null,
    source: VERSION_DEPLOY_SOURCE_MANUAL,
    deployedAtTimezone: "America/Sao_Paulo",
    createdByUserId: "u1",
    removedAt: null,
    removedByUserId: null,
    contentPurgedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...partial,
  };
}

describe("version-deploy-context", () => {
  it("limites GO: 80/280 chars, 100 ativos, retenção 90 dias, origem Manual", () => {
    expect(VERSION_LABEL_MAX).toBe(80);
    expect(NOTES_MAX).toBe(280);
    expect(VERSION_DEPLOY_MAX_ACTIVE_PER_SITE).toBe(100);
    expect(VERSION_DEPLOY_RETENTION_DAYS).toBe(90);
    expect(VERSION_DEPLOY_SOURCE_MANUAL).toBe("Manual");
    expect(NEARBY_DEPLOY_WINDOW_MS).toBe(24 * 60 * 60 * 1000);
  });

  it("rejeita URL/segredo sem persistir", () => {
    expect(() => validateVersionLabel("https://deploy.example/x")).toThrow(
      "VERSION_LABEL_FORBIDDEN",
    );
    expect(() => validateNotes("token sk_live_abcdef")).toThrow(
      "NOTES_FORBIDDEN",
    );
  });

  it("aceita versão local e notas opcionais", () => {
    expect(validateVersionLabel("  release-1.2.3  ")).toBe("release-1.2.3");
    expect(validateNotes("")).toBeNull();
    expect(validateNotes("  hotfix checkout  ")).toBe("hotfix checkout");
  });

  it("exige fuso explícito permitido", () => {
    expect(parseDeployTimezone("America/Sao_Paulo")).toBe("America/Sao_Paulo");
    expect(parseDeployTimezone("UTC")).toBe("UTC");
    expect(() => parseDeployTimezone("Europe/Lisbon")).toThrow(
      "TIMEZONE_INVALID",
    );
  });

  it("converte datetime-local + fuso para UTC", () => {
    const utc = parseDeployedAtWithTimezone("2026-12-06T14:00", "UTC");
    expect(utc.toISOString()).toBe("2026-12-06T14:00:00.000Z");

    const sp = parseDeployedAtWithTimezone(
      "2026-12-06T11:00",
      "America/Sao_Paulo",
    );
    // America/Sao_Paulo = UTC-3 (sem DST em dez/2026)
    expect(sp.toISOString()).toBe("2026-12-06T14:00:00.000Z");
  });

  it("expira após 90 dias do deploy", () => {
    const deployedAt = new Date("2026-01-01T00:00:00.000Z");
    expect(
      isExpiredDeploy(deployedAt, new Date("2026-03-31T00:00:00.000Z")),
    ).toBe(false);
    expect(
      isExpiredDeploy(deployedAt, new Date("2026-04-01T00:00:00.000Z")),
    ).toBe(true);
  });

  it("seleciona deploys ±24h por distância; empate = mais recente", () => {
    const incidentAt = new Date("2026-12-06T12:00:00.000Z");
    const olderClose = stubDeploy({
      id: "a",
      versionLabel: "older",
      deployedAt: new Date("2026-12-06T11:00:00.000Z"),
    });
    const newerSameDist = stubDeploy({
      id: "b",
      versionLabel: "newer-tie",
      deployedAt: new Date("2026-12-06T13:00:00.000Z"),
    });
    const far = stubDeploy({
      id: "c",
      versionLabel: "far",
      deployedAt: new Date("2026-12-08T12:00:00.000Z"),
    });
    const softRemoved = stubDeploy({
      id: "d",
      versionLabel: "gone",
      deployedAt: new Date("2026-12-06T12:30:00.000Z"),
      removedAt: new Date(),
    });

    const result = selectNearbyDeploysForIncident(
      { startedAt: incidentAt },
      [far, olderClose, softRemoved, newerSameDist],
    );

    expect(result.status).toBe("OK");
    expect(result.items.map((i) => i.record.id)).toEqual(["b", "a"]);
    expect(MICROCOPY_VERSION_DEPLOY.nearbyHint).toContain(
      "Deploy registrado próximo",
    );
  });

  it("estados vazios: sem horário e janela sem registros", () => {
    expect(
      selectNearbyDeploysForIncident({ startedAt: null }, []).status,
    ).toBe("NO_INCIDENT_TIME");
    expect(
      selectNearbyDeploysForIncident(
        { startedAt: new Date("2026-12-06T12:00:00.000Z") },
        [
          stubDeploy({
            id: "x",
            deployedAt: new Date("2026-11-01T00:00:00.000Z"),
          }),
        ],
      ).status,
    ).toBe("EMPTY");
  });

  it("registro soft-removed ou purgado não é ativo", () => {
    const now = new Date("2026-12-06T12:00:00.000Z");
    expect(
      isActiveDeployRecord(
        stubDeploy({
          id: "1",
          deployedAt: now,
          removedAt: now,
        }),
        now,
      ),
    ).toBe(false);
    expect(
      isActiveDeployRecord(
        stubDeploy({
          id: "2",
          deployedAt: now,
          contentPurgedAt: now,
          versionLabel: "",
        }),
        now,
      ),
    ).toBe(false);
  });
});
