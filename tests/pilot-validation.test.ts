import { describe, expect, it } from "vitest";
import { AUTH_STATUS } from "@/lib/authorization";
import { CLASSIFICATION } from "@/lib/health";
import type { SiteHealthSummary } from "@/lib/health";
import {
  MICROCOPY_PILOT,
  PILOT_VERDICT,
  PILOT_VERDICT_NOTE_MAX,
  buildPilotValidationView,
  evaluateHealthCheck,
  evaluateOnboardingCheck,
  evaluatePlanUsageCheck,
  evaluateRetentionCheck,
  normalizePilotVerdictNote,
  parsePilotVerdict,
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
    expect(MICROCOPY_PILOT.noteHint).toMatch(/Não dispara/i);
  });
});

describe("pilot human verdicts (SPRINT-041)", () => {
  it("enum fechado CONTINUE | ADJUST | STOP", () => {
    expect(parsePilotVerdict("CONTINUE")).toBe(PILOT_VERDICT.CONTINUE);
    expect(parsePilotVerdict("adjust")).toBe(PILOT_VERDICT.ADJUST);
    expect(parsePilotVerdict("Stop")).toBe(PILOT_VERDICT.STOP);
    expect(() => parsePilotVerdict("GO_LIVE")).toThrow("VERDICT_INVALID");
    expect(() => parsePilotVerdict("")).toThrow("VERDICT_INVALID");
  });

  it("nota: vazia após trim vira ausente; limite 500", () => {
    expect(normalizePilotVerdictNote("   ")).toBeNull();
    expect(normalizePilotVerdictNote("ok")).toBe("ok");
    expect(normalizePilotVerdictNote("  nota  ")).toBe("nota");
    expect(() =>
      normalizePilotVerdictNote("x".repeat(PILOT_VERDICT_NOTE_MAX + 1)),
    ).toThrow("NOTE_TOO_LONG");
    expect(
      normalizePilotVerdictNote("x".repeat(PILOT_VERDICT_NOTE_MAX)),
    ).toHaveLength(PILOT_VERDICT_NOTE_MAX);
  });

  it("view inclui histórico vazio e canRecord", () => {
    const view = buildPilotValidationView({
      organizationId: "o1",
      siteId: "s1",
      onboarding: "OK",
      health: "OK",
      planUsage: "OK",
      retention: "OK",
      canRecord: true,
    });
    expect(view.canRecord).toBe(true);
    expect(view.verdicts.items).toEqual([]);
    expect(view.verdicts.limit).toBe(50);
    expect(view.verdicts.hasMore).toBe(false);
  });
});
