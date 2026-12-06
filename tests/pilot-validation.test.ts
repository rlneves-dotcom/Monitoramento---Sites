import { describe, expect, it } from "vitest";
import { AUTH_STATUS } from "@/lib/authorization";
import { CLASSIFICATION } from "@/lib/health";
import type { SiteHealthSummary } from "@/lib/health";
import {
  MICROCOPY_PILOT,
  evaluateHealthCheck,
  evaluateOnboardingCheck,
  evaluatePlanUsageCheck,
  evaluateRetentionCheck,
  resolvePilotCheckState,
} from "@/lib/pilot-validation";

describe("pilot-validation states", () => {
  it("prioridade Bloqueado > Indisponível > Pendente > Ok", () => {
    expect(
      resolvePilotCheckState({
        blocked: true,
        unavailable: true,
        pending: true,
        ok: true,
      }),
    ).toBe("BLOQUEADO");
    expect(
      resolvePilotCheckState({ unavailable: true, pending: true, ok: true }),
    ).toBe("INDISPONIVEL");
    expect(resolvePilotCheckState({ pending: true, ok: true })).toBe(
      "PENDENTE",
    );
    expect(resolvePilotCheckState({ ok: true })).toBe("OK");
  });

  it("onboarding: rejeitado bloqueia; inativo pendente; ativo ok", () => {
    expect(
      evaluateOnboardingCheck(
        {
          active: true,
          authorizationStatus: AUTH_STATUS.REJECTED,
        },
        false,
      ),
    ).toBe("BLOQUEADO");
    expect(
      evaluateOnboardingCheck(
        {
          active: false,
          authorizationStatus: AUTH_STATUS.APPROVED,
        },
        false,
      ),
    ).toBe("PENDENTE");
    expect(
      evaluateOnboardingCheck(
        {
          active: true,
          authorizationStatus: AUTH_STATUS.APPROVED,
        },
        false,
      ),
    ).toBe("OK");
    expect(evaluateOnboardingCheck(null, true)).toBe("INDISPONIVEL");
  });

  it("saúde: HEALTHY ok; incidente aberto bloqueia; sem latest pendente", () => {
    const healthy: SiteHealthSummary = {
      siteId: "s1",
      eligible: true,
      latest: {
        classification: CLASSIFICATION.HEALTHY,
      } as SiteHealthSummary["latest"],
      latestBySource: [],
      openIncident: null,
    };
    expect(evaluateHealthCheck(healthy, false)).toBe("OK");

    const open = {
      ...healthy,
      openIncident: { id: "i1" } as NonNullable<
        SiteHealthSummary["openIncident"]
      >,
    };
    expect(evaluateHealthCheck(open, false)).toBe("BLOQUEADO");

    expect(
      evaluateHealthCheck(
        {
          siteId: "s1",
          eligible: true,
          latest: null,
          latestBySource: [],
          openIncident: null,
        },
        false,
      ),
    ).toBe("PENDENTE");
    expect(evaluateHealthCheck(null, true)).toBe("INDISPONIVEL");
  });

  it("plano/consumo: overLimit bloqueia; sem usage indisponível", () => {
    const plan = {
      planCode: "DEVELOPER",
      overLimit: false,
    } as Parameters<typeof evaluatePlanUsageCheck>[0];
    const usage = {
      investigationCount: 0,
    } as Parameters<typeof evaluatePlanUsageCheck>[1];
    expect(evaluatePlanUsageCheck(plan, usage, false, false)).toBe("OK");
    expect(
      evaluatePlanUsageCheck(
        { ...plan!, overLimit: true },
        usage,
        false,
        false,
      ),
    ).toBe("BLOQUEADO");
    expect(evaluatePlanUsageCheck(plan, null, false, true)).toBe(
      "INDISPONIVEL",
    );
  });

  it("retenção e microcopy anti publish", () => {
    expect(evaluateRetentionCheck(true, false)).toBe("OK");
    expect(evaluateRetentionCheck(false, true)).toBe("INDISPONIVEL");
    expect(MICROCOPY_PILOT.support).toMatch(/publicação ou provisionamento/i);
    expect(MICROCOPY_PILOT.title).toBe("Validação de piloto");
  });
});
