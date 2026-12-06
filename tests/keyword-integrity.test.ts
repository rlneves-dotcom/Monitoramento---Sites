import { describe, expect, it } from "vitest";
import {
  FIXTURE_AVAILABILITY,
  FIXTURE_MAX_BYTES,
  KEYWORD_MAX_BYTES,
  KEYWORD_RESULT,
  evaluateKeywordAgainstFixture,
  looksLikeUrl,
  utf8ByteLength,
  validateFixtureBody,
  validateFixtureKey,
  validateKeywordInput,
} from "@/lib/keyword-integrity";

describe("keyword-integrity", () => {
  it("limites de bytes", () => {
    expect(KEYWORD_MAX_BYTES).toBe(256);
    expect(FIXTURE_MAX_BYTES).toBe(256 * 1024);
    expect(utf8ByteLength("ação")).toBeGreaterThan(4);
  });

  it("rejeita keyword vazia, URL e oversized", () => {
    expect(() => validateKeywordInput("  ")).toThrow("KEYWORD_EMPTY");
    expect(() => validateKeywordInput("https://evil.example")).toThrow(
      "KEYWORD_URL_FORBIDDEN",
    );
    expect(() => validateKeywordInput("a".repeat(300))).toThrow(
      "KEYWORD_TOO_LARGE",
    );
    expect(validateKeywordInput("  hello  ")).toBe("hello");
  });

  it("rejeita fixtureKey com URL e body oversized", () => {
    expect(() => validateFixtureKey("http://x")).toThrow(
      "FIXTURE_URL_FORBIDDEN",
    );
    expect(validateFixtureKey("home-v1")).toBe("home-v1");
    expect(() => validateFixtureBody("x".repeat(FIXTURE_MAX_BYTES + 1))).toThrow(
      "FIXTURE_TOO_LARGE",
    );
  });

  it("looksLikeUrl", () => {
    expect(looksLikeUrl("https://a.com")).toBe(true);
    expect(looksLikeUrl("texto normal")).toBe(false);
  });

  it("PRESENT / ABSENT / INCONCLUSIVE", () => {
    expect(
      evaluateKeywordAgainstFixture("ok", {
        body: "status ok online",
        availability: FIXTURE_AVAILABILITY.AVAILABLE,
      }),
    ).toEqual({ result: KEYWORD_RESULT.PRESENT, reason: "keyword_found" });

    expect(
      evaluateKeywordAgainstFixture("ok", {
        body: "status down",
        availability: FIXTURE_AVAILABILITY.AVAILABLE,
      }),
    ).toEqual({ result: KEYWORD_RESULT.ABSENT, reason: "keyword_not_found" });

    expect(
      evaluateKeywordAgainstFixture("ok", {
        body: "qualquer",
        availability: FIXTURE_AVAILABILITY.RESTRICTED,
      }),
    ).toEqual({
      result: KEYWORD_RESULT.INCONCLUSIVE,
      reason: "fixture_restricted",
    });
  });

  it("ABSENT não implica incidente (contrato documentado no motivo)", () => {
    const r = evaluateKeywordAgainstFixture("token", {
      body: "sem o texto",
      availability: FIXTURE_AVAILABILITY.AVAILABLE,
    });
    expect(r.result).toBe(KEYWORD_RESULT.ABSENT);
    expect(r.reason).not.toMatch(/incident|confirm/i);
  });
});
