import { describe, expect, it } from "vitest";
import {
  MICROCOPY_ALERTS,
  buildAvisosHref,
  resolveAlertSiteScope,
  siteListAlertsLinkLabel,
} from "@/lib/alerts";

describe("SPRINT-043 alert site filter", () => {
  const sites = [{ id: "site-a" }, { id: "site-b" }];

  it("sem siteId → all; id no escopo → site; fora → empty", () => {
    expect(resolveAlertSiteScope(undefined, sites)).toEqual({ kind: "all" });
    expect(resolveAlertSiteScope("", sites)).toEqual({ kind: "all" });
    expect(resolveAlertSiteScope("  ", sites)).toEqual({ kind: "all" });
    expect(resolveAlertSiteScope("site-a", sites)).toEqual({
      kind: "site",
      siteId: "site-a",
    });
    expect(resolveAlertSiteScope("site-x", sites)).toEqual({ kind: "empty" });
    expect(resolveAlertSiteScope("site-a", [])).toEqual({ kind: "empty" });
  });

  it("buildAvisosHref preserva filtro e site", () => {
    expect(buildAvisosHref("org1")).toBe("/org/org1/avisos");
    expect(buildAvisosHref("org1", { filtro: "unread" })).toBe(
      "/org/org1/avisos?filtro=unread",
    );
    expect(buildAvisosHref("org1", { siteId: "s1" })).toBe(
      "/org/org1/avisos?siteId=s1",
    );
    expect(
      buildAvisosHref("org1", { filtro: "read", siteId: "s1" }),
    ).toBe("/org/org1/avisos?filtro=read&siteId=s1");
    expect(buildAvisosHref("org1", { filtro: "all", siteId: null })).toBe(
      "/org/org1/avisos?filtro=all",
    );
  });

  it("empty state único sem metadados de site", () => {
    expect(MICROCOPY_ALERTS.empty).toBe("Nenhum aviso.");
    expect(MICROCOPY_ALERTS.siteFilterClear).toMatch(/Limpar/i);
  });
});

describe("SPRINT-070 atalho Ver avisos", () => {
  it("rótulo visível e nome acessível começam iguais", () => {
    expect(MICROCOPY_ALERTS.siteListAlertsLink).toBe("Ver avisos");
    expect(siteListAlertsLinkLabel("Loja Alpha")).toBe(
      "Ver avisos de Loja Alpha",
    );
    expect(siteListAlertsLinkLabel("")).toBe("Ver avisos de este site");
  });

  it("atalho da lista usa só siteId na query", () => {
    expect(buildAvisosHref("org1", { siteId: "site-a" })).toBe(
      "/org/org1/avisos?siteId=site-a",
    );
    expect(buildAvisosHref("org1", { siteId: "site-a" })).not.toMatch(
      /filtro=/,
    );
  });
});
