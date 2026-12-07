import { describe, expect, it } from "vitest";
import {
  MICROCOPY_ONBOARDING,
  ONBOARDING_UNAVAILABLE_RESOURCES,
  deriveOnboardingProgress,
  onboardingUnavailable,
} from "@/lib/onboarding";

describe("onboarding progress", () => {
  it("sem org: passos pendentes; primeira ação incompleta", () => {
    const p = deriveOnboardingProgress({
      organizationCount: 0,
      siteCount: 0,
    });
    expect(p.loaded).toBe(true);
    expect(p.firstActionComplete).toBe(false);
    expect(p.onboardingComplete).toBe(false);
    expect(p.steps.map((s) => s.state)).toEqual(["pending", "pending"]);
  });

  it("com org sem site: primeira ação ok; onboarding incompleto", () => {
    const p = deriveOnboardingProgress({
      organizationCount: 1,
      siteCount: 0,
    });
    expect(p.firstActionComplete).toBe(true);
    expect(p.onboardingComplete).toBe(false);
    expect(p.steps.map((s) => s.state)).toEqual(["done", "pending"]);
  });

  it("com org e site: onboarding completo", () => {
    const p = deriveOnboardingProgress({
      organizationCount: 2,
      siteCount: 3,
    });
    expect(p.onboardingComplete).toBe(true);
    expect(p.steps.map((s) => s.state)).toEqual(["done", "done"]);
  });

  it("remover último site (siteCount 0) reabre passo 2", () => {
    const p = deriveOnboardingProgress({
      organizationCount: 1,
      siteCount: 0,
    });
    expect(p.steps[1].state).toBe("pending");
    expect(p.onboardingComplete).toBe(false);
  });

  it("siteCount sem org não marca site como feito", () => {
    const p = deriveOnboardingProgress({
      organizationCount: 0,
      siteCount: 5,
    });
    expect(p.hasSite).toBe(false);
    expect(p.steps[1].state).toBe("pending");
  });

  it("lista fechada de indisponíveis e estado unavailable", () => {
    expect([...ONBOARDING_UNAVAILABLE_RESOURCES]).toEqual([
      "e-mail",
      "OAuth",
      "tour pago",
      "provisionamento",
      "publicação",
    ]);
    expect(onboardingUnavailable()).toEqual({ loaded: false });
    expect(MICROCOPY_ONBOARDING.unavailableData.length).toBeGreaterThan(10);
  });
});
