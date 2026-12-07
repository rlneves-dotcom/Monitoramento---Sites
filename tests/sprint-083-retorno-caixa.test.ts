import { describe, expect, it } from "vitest";
import {
  ALERT_KIND_FILTER_SESSION_PREFIX,
  MICROCOPY_ALERTS,
  alertKindFilterSessionKey,
  alertSiteContextHref,
  buildAvisosHref,
  isAvisosSiteReturnRequest,
  parseStoredAlertKindFilter,
} from "@/lib/alerts";

describe("SPRINT-083 retorno à caixa e sessão de tipo", () => {
  it("atalho do site marca from=avisos", () => {
    expect(alertSiteContextHref("orgA", "siteB")).toBe(
      "/org/orgA/sites/siteB?from=avisos",
    );
    expect(isAvisosSiteReturnRequest("avisos")).toBe(true);
    expect(isAvisosSiteReturnRequest("AVISOS")).toBe(true);
    expect(isAvisosSiteReturnRequest("sites")).toBe(false);
    expect(isAvisosSiteReturnRequest(null)).toBe(false);
  });

  it("buildAvisosHref grava tipo=all para limpar de forma explícita", () => {
    expect(
      buildAvisosHref("org1", {
        filtro: "unread",
        siteId: "s1",
        tipo: "all",
      }),
    ).toBe("/org/org1/avisos?filtro=unread&siteId=s1&tipo=all");
  });

  it("chave de sessão de tipo é isolada por organização", () => {
    expect(alertKindFilterSessionKey("org-x")).toBe(
      `${ALERT_KIND_FILTER_SESSION_PREFIX}org-x`,
    );
    expect(parseStoredAlertKindFilter("confirmed")).toBe("confirmed");
    expect(parseStoredAlertKindFilter("recovered")).toBe("recovered");
    expect(parseStoredAlertKindFilter("all")).toBe("all");
    expect(parseStoredAlertKindFilter("nope")).toBeNull();
  });

  it("microcopy de retorno à caixa", () => {
    expect(MICROCOPY_ALERTS.returnToAvisosLabel).toBe(
      "Voltar à caixa de avisos",
    );
  });
});
