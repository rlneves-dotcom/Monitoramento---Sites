import { describe, expect, it } from "vitest";
import { MICROCOPY_ALERTS, siteFilterActiveLabel } from "@/lib/alerts";

describe("SPRINT-077 siteFilterActiveLabel", () => {
  it("prefixo + nome; sufixo inativo alinhado ao select", () => {
    expect(MICROCOPY_ALERTS.siteFilterActivePrefix).toBe("Filtrado por:");
    expect(siteFilterActiveLabel("Loja Alpha")).toBe(
      "Filtrado por: Loja Alpha",
    );
    expect(siteFilterActiveLabel("Loja Alpha", true)).toBe(
      "Filtrado por: Loja Alpha",
    );
    expect(siteFilterActiveLabel("Loja Beta", false)).toBe(
      "Filtrado por: Loja Beta (inativo)",
    );
    expect(siteFilterActiveLabel("")).toBe("Filtrado por: este site");
  });
});
