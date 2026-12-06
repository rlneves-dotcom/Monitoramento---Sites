import { describe, expect, it } from "vitest";
import {
  MICROCOPY_ALERTS,
  buildAvisosHref,
  resolveAlertSiteScope,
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
      "/org/org1/avisos",
    );
  });

  it("empty state único sem metadados de site", () => {
    expect(MICROCOPY_ALERTS.empty).toBe("Nenhum aviso.");
    expect(MICROCOPY_ALERTS.siteFilterClear).toMatch(/Limpar/i);
  });
});
