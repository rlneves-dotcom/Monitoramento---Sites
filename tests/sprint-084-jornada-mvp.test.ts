import { describe, expect, it } from "vitest";
import {
  MICROCOPY_MVP_JOURNEY,
  MVP_AUTH_DEMO_HOSTNAME,
  MVP_JOURNEY_MARCOS,
  buildLacuna,
  summarizeJourneyReport,
} from "@/lib/mvp-demo-journey";

describe("SPRINT-084 jornada integrada MVP", () => {
  it("define os oito marcos na ordem do GO", () => {
    expect(MVP_JOURNEY_MARCOS.map((m) => m.id)).toEqual([
      "cadastro",
      "autorizacao",
      "observacao",
      "incidente",
      "evidencia",
      "revisao",
      "recuperacao",
      "relatorio",
    ]);
    expect(MVP_JOURNEY_MARCOS).toHaveLength(8);
  });

  it("registra lacuna com marco, observado e impacto", () => {
    const lacuna = buildLacuna(
      "evidencia",
      "sem evidência ativa",
      "revisor precisa anexar",
    );
    expect(lacuna.marcoId).toBe("evidencia");
    expect(lacuna.observed).toContain("evidência");
    expect(lacuna.impact).toContain("revisor");
  });

  it("resume relatório com contagens", () => {
    expect(
      summarizeJourneyReport({
        prepared: false,
        role: "member",
        okMarcos: 0,
        totalMarcos: 8,
        lacunaCount: 0,
        coherencePass: 0,
        coherenceTotal: 4,
      }),
    ).toContain("não preparado");
    expect(
      summarizeJourneyReport({
        prepared: true,
        role: "owner",
        okMarcos: 5,
        totalMarcos: 8,
        lacunaCount: 2,
        coherencePass: 3,
        coherenceTotal: 4,
      }),
    ).toBe(
      "Cenário preparado. Papel: owner. Marcos OK: 5/8. Lacunas: 2. Coerência: 3/4.",
    );
  });

  it("hostname de auth demo e microcopy estáveis", () => {
    expect(MVP_AUTH_DEMO_HOSTNAME).toBe("mvp-jornada-auth.local");
    expect(MICROCOPY_MVP_JOURNEY.title).toContain("Jornada");
    expect(MICROCOPY_MVP_JOURNEY.isolationNote).toContain("organizationId");
  });
});
