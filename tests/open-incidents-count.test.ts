import { describe, expect, it } from "vitest";
import {
  formatOpenIncidentsBadgeCount,
  openIncidentsBadgeAriaLabel,
} from "@/lib/open-incidents-count";

describe("formatOpenIncidentsBadgeCount", () => {
  it("exibe zero e positivos abaixo do cap", () => {
    expect(formatOpenIncidentsBadgeCount(0)).toBe("0");
    expect(formatOpenIncidentsBadgeCount(1)).toBe("1");
    expect(formatOpenIncidentsBadgeCount(99)).toBe("99");
  });

  it("cap visual 99+; total exato fica no aria", () => {
    expect(formatOpenIncidentsBadgeCount(100)).toBe("99+");
    expect(openIncidentsBadgeAriaLabel(100)).toBe("100 incidentes abertos");
    expect(openIncidentsBadgeAriaLabel(1)).toBe("1 incidente aberto");
    expect(openIncidentsBadgeAriaLabel(0)).toBe("0 incidentes abertos");
  });
});
