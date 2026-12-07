import { describe, expect, it } from "vitest";
import {
  MICROCOPY_REC,
  REC_CONFIDENCE,
  REC_IMPACT,
  REC_STATUS,
  canReviewTransition,
  canSubmitForReview,
  hasMinimumVerifiableSignal,
  parseFollowUpLog,
  parseRecConfidence,
  parseRecImpact,
  resolveInitialStatus,
  statusLabel,
} from "@/lib/maintenance-recommendation";

describe("maintenance-recommendation rules", () => {
  it("exige sinal mínimo verificável", () => {
    expect(
      hasMinimumVerifiableSignal({
        signalSource: "observação",
        signalReference: "obs-1",
        signalObservedAt: new Date("2026-12-06T12:00:00.000Z"),
        proposedAction: "reiniciar cache",
        signalJustification: "sinal aponta para cache",
      }),
    ).toBe(true);
    expect(
      hasMinimumVerifiableSignal({
        signalSource: "",
        signalReference: "x",
        signalObservedAt: new Date("2026-12-06T12:00:00.000Z"),
        proposedAction: "ação",
        signalJustification: "porque",
      }),
    ).toBe(false);
  });

  it("confiança baixa ou sinal incompleto → Evidência insuficiente", () => {
    expect(
      resolveInitialStatus(REC_CONFIDENCE.BAIXA, true, false),
    ).toBe(REC_STATUS.EVIDENCIA_INSUFICIENTE);
    expect(
      resolveInitialStatus(REC_CONFIDENCE.MEDIA, false, false),
    ).toBe(REC_STATUS.EVIDENCIA_INSUFICIENTE);
    expect(
      resolveInitialStatus(REC_CONFIDENCE.ALTA, true, false),
    ).toBe(REC_STATUS.RASCUNHO);
    expect(
      resolveInitialStatus(REC_CONFIDENCE.ALTA, true, true),
    ).toBe(REC_STATUS.EVIDENCIA_INSUFICIENTE);
  });

  it("envio para revisão só com média/alta + sinal mínimo em rascunho/insuficiente", () => {
    expect(
      canSubmitForReview(
        REC_STATUS.RASCUNHO,
        REC_CONFIDENCE.MEDIA,
        true,
      ),
    ).toBe(true);
    expect(
      canSubmitForReview(
        REC_STATUS.EVIDENCIA_INSUFICIENTE,
        REC_CONFIDENCE.ALTA,
        true,
      ),
    ).toBe(true);
    expect(
      canSubmitForReview(
        REC_STATUS.RASCUNHO,
        REC_CONFIDENCE.BAIXA,
        true,
      ),
    ).toBe(false);
    expect(
      canSubmitForReview(
        REC_STATUS.EM_REVISAO,
        REC_CONFIDENCE.ALTA,
        true,
      ),
    ).toBe(false);
  });

  it("revisão: aprovar/rejeitar/devolver só a partir de Em revisão", () => {
    expect(
      canReviewTransition(REC_STATUS.EM_REVISAO, REC_STATUS.APROVADA),
    ).toBe(true);
    expect(
      canReviewTransition(REC_STATUS.EM_REVISAO, REC_STATUS.REJEITADA),
    ).toBe(true);
    expect(
      canReviewTransition(REC_STATUS.EM_REVISAO, REC_STATUS.RASCUNHO),
    ).toBe(true);
    expect(
      canReviewTransition(REC_STATUS.RASCUNHO, REC_STATUS.APROVADA),
    ).toBe(false);
    expect(
      canReviewTransition(REC_STATUS.APROVADA, REC_STATUS.ENCERRADA),
    ).toBe(false);
  });

  it("parse de confiança/impacto e follow-up log", () => {
    expect(parseRecConfidence("MEDIA")).toBe(REC_CONFIDENCE.MEDIA);
    expect(parseRecImpact("ALTO")).toBe(REC_IMPACT.ALTO);
    expect(() => parseRecConfidence("X")).toThrow("CONFIDENCE_INVALID");
    expect(parseFollowUpLog("[]")).toEqual([]);
    expect(
      parseFollowUpLog(
        JSON.stringify([
          { at: "2026-12-06T12:00:00.000Z", byUserId: "u1", note: "ok" },
        ]),
      ),
    ).toHaveLength(1);
    expect(parseFollowUpLog("not-json")).toEqual([]);
  });

  it("microcopy: aprovação ≠ execução; MaintenanceWindow distinto", () => {
    expect(MICROCOPY_REC.hint).toMatch(/≠ alteração aplicada/i);
    expect(MICROCOPY_REC.hint).toMatch(/Sem execução automática/i);
    expect(statusLabel(REC_STATUS.EVIDENCIA_INSUFICIENTE)).toBe(
      MICROCOPY_REC.insufficient,
    );
    expect(MICROCOPY_REC.title).not.toMatch(/Janelas de manutenção/i);
  });
});
