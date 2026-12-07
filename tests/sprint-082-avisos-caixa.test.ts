import { describe, expect, it } from "vitest";
import {
  ALERT_KIND,
  MICROCOPY_ALERTS,
  alertKindFilterToDbKind,
  alertSiteContextHref,
  buildAvisosCsvHref,
  buildAvisosHref,
  kindFilterActiveLabel,
  kindFilterActiveLinkProps,
  parseAlertKindFilter,
} from "@/lib/alerts";
import {
  AVISOS_LIST_CSV_HEADER,
  avisosListCsvFilename,
  buildAvisosListCsv,
} from "@/lib/avisos-list-export";

describe("SPRINT-082 filtro de tipo e atalho de site", () => {
  it("parseAlertKindFilter aceita confirmed/recovered e cai em all", () => {
    expect(parseAlertKindFilter("confirmed")).toBe("confirmed");
    expect(parseAlertKindFilter("recovered")).toBe("recovered");
    expect(parseAlertKindFilter("all")).toBe("all");
    expect(parseAlertKindFilter("")).toBe("all");
    expect(parseAlertKindFilter("x")).toBe("all");
    expect(parseAlertKindFilter(null)).toBe("all");
  });

  it("alertKindFilterToDbKind mapeia para ALERT_KIND", () => {
    expect(alertKindFilterToDbKind("confirmed")).toBe(
      ALERT_KIND.INCIDENT_CONFIRMED,
    );
    expect(alertKindFilterToDbKind("recovered")).toBe(
      ALERT_KIND.INCIDENT_RECOVERED,
    );
    expect(alertKindFilterToDbKind("all")).toBeNull();
  });

  it("buildAvisosHref preserva filtro, site e tipo", () => {
    expect(
      buildAvisosHref("org1", {
        filtro: "unread",
        siteId: "site-a",
        tipo: "confirmed",
      }),
    ).toBe("/org/org1/avisos?filtro=unread&siteId=site-a&tipo=confirmed");
    expect(buildAvisosHref("org1", { tipo: "all" })).toBe(
      "/org/org1/avisos?tipo=all",
    );
    expect(buildAvisosHref("org1", { tipo: "recovered" })).toBe(
      "/org/org1/avisos?tipo=recovered",
    );
  });

  it("buildAvisosCsvHref espelha os mesmos query params", () => {
    expect(
      buildAvisosCsvHref("org1", {
        filtro: "read",
        siteId: "s1",
        tipo: "recovered",
      }),
    ).toBe("/org/org1/avisos/csv?filtro=read&siteId=s1&tipo=recovered");
    expect(buildAvisosCsvHref("org1")).toBe("/org/org1/avisos/csv");
  });

  it("kindFilterActiveLinkProps destaca só o ativo", () => {
    expect(kindFilterActiveLinkProps("confirmed", "confirmed")).toEqual({
      "aria-current": "true",
      style: { fontWeight: 700 },
    });
    expect(kindFilterActiveLinkProps("confirmed", "all")).toEqual({});
  });

  it("kindFilterActiveLabel e microcopy de atalho", () => {
    expect(kindFilterActiveLabel("confirmed")).toContain(
      MICROCOPY_ALERTS.kindFilterConfirmed,
    );
    expect(kindFilterActiveLabel("all")).toBeNull();
    expect(MICROCOPY_ALERTS.siteContextShortcutLabel).toBe(
      "Abrir contexto do site",
    );
    expect(alertSiteContextHref("org1", "site9")).toBe(
      "/org/org1/sites/site9?from=avisos",
    );
  });
});

describe("SPRINT-082 export CSV da caixa", () => {
  it("buildAvisosListCsv gera cabeçalho mínimo e neutraliza fórmula", () => {
    const csv = buildAvisosListCsv([
      {
        id: "alert-1",
        siteName: "=CMD",
        kindLabel: "Incidente confirmado",
        readLabel: "nao",
        createdAtIso: "2026-05-01T12:00:00.000Z",
      },
    ]);
    expect(csv.startsWith(AVISOS_LIST_CSV_HEADER + "\n")).toBe(true);
    expect(AVISOS_LIST_CSV_HEADER).toBe("id,site,tipo,lido,criadoEm");
    expect(csv).toContain("'=CMD");
    expect(csv).toContain("Incidente confirmado");
    expect(avisosListCsvFilename("abcdefghijklmnop")).toBe(
      "avisos-abcdefgh.csv",
    );
  });

  it("lista vazia ainda tem só o cabeçalho", () => {
    expect(buildAvisosListCsv([])).toBe(AVISOS_LIST_CSV_HEADER + "\n");
  });
});
