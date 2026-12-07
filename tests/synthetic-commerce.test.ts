import { describe, expect, it } from "vitest";
import {
  JOURNEY_MAX_PER_SITE,
  LABEL_MAX_CHARS,
  STEP_MAX_PER_JOURNEY,
  STEP_RESULT,
  aggregateJourneyResult,
  evaluateSyntheticStep,
  looksLikeSecret,
  looksLikeUrl,
  validateSyntheticLabel,
  validateSyntheticValue,
} from "@/lib/synthetic-commerce";

describe("synthetic-commerce", () => {
  it("limites GO: 10 jornadas, 10 etapas, 80 chars", () => {
    expect(JOURNEY_MAX_PER_SITE).toBe(10);
    expect(STEP_MAX_PER_JOURNEY).toBe(10);
    expect(LABEL_MAX_CHARS).toBe(80);
  });

  it("rejeita URL e segredo sem expor o valor", () => {
    expect(looksLikeUrl("https://pay.example/checkout")).toBe(true);
    expect(looksLikeSecret("api_key=abc")).toBe(true);
    expect(looksLikeSecret("Bearer tokensecretvalue123456789012")).toBe(true);
    expect(() => validateSyntheticLabel("https://x.com")).toThrow(
      "LABEL_FORBIDDEN",
    );
    expect(() => validateSyntheticValue("password=secret")).toThrow(
      "VALUE_FORBIDDEN",
    );
  });

  it("aceita rótulos/valores sintéticos seguros", () => {
    expect(validateSyntheticLabel("  Checkout simulado  ")).toBe(
      "Checkout simulado",
    );
    expect(validateSyntheticValue("ok-pagamento")).toBe("ok-pagamento");
  });

  it("etapa: match PASSOU, diverge FALHOU, ausente/rejeitado NAO_AVALIADA", () => {
    expect(
      evaluateSyntheticStep({ expected: "ok", observed: "ok" }).result,
    ).toBe(STEP_RESULT.PASSED);
    expect(
      evaluateSyntheticStep({ expected: "ok", observed: "fail" }).result,
    ).toBe(STEP_RESULT.FAILED);
    expect(
      evaluateSyntheticStep({ expected: "ok", observed: null }).result,
    ).toBe(STEP_RESULT.UNEVALUATED);
    expect(
      evaluateSyntheticStep({
        expected: "ok",
        observed: "https://evil.example",
      }).observed,
    ).toBeNull();
  });

  it("agregação da jornada", () => {
    expect(
      aggregateJourneyResult([
        STEP_RESULT.PASSED,
        STEP_RESULT.PASSED,
      ]),
    ).toBe(STEP_RESULT.PASSED);
    expect(
      aggregateJourneyResult([
        STEP_RESULT.PASSED,
        STEP_RESULT.FAILED,
      ]),
    ).toBe(STEP_RESULT.FAILED);
    expect(
      aggregateJourneyResult([
        STEP_RESULT.PASSED,
        STEP_RESULT.UNEVALUATED,
      ]),
    ).toBe(STEP_RESULT.UNEVALUATED);
  });
});
