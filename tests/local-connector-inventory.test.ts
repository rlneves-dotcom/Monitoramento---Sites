import { describe, expect, it } from "vitest";
import {
  CONNECTOR_STATE,
  LOCAL_CONNECTOR_CATALOG,
  buildLocalConnectorInventory,
  type LocalConnectorSignals,
} from "@/lib/local-connector-inventory";

const empty: LocalConnectorSignals = {
  probeIsLocalSite: false,
  hasLocalObservations: false,
  hasAnyObservations: false,
  hasKeywordExpectation: false,
  hasKeywordFixturesOrResults: false,
  hasCommerceJourneys: false,
  hasCommerceResults: false,
  hasActiveDeploys: false,
  hasInactiveDeploys: false,
  hasActiveLogBatches: false,
  hasInactiveLogBatches: false,
  hasActiveEvidence: false,
  hasInactiveEvidence: false,
  hasSiteAlerts: false,
  hasActiveMaintenance: false,
  hasCanceledMaintenance: false,
};

describe("buildLocalConnectorInventory", () => {
  it("expõe os 8 itens na ordem do catálogo", () => {
    const items = buildLocalConnectorInventory(empty);
    expect(items.map((i) => i.id)).toEqual(
      LOCAL_CONNECTOR_CATALOG.map((c) => c.id),
    );
    expect(items.every((i) => i.state === CONNECTOR_STATE.AUSENTE)).toBe(true);
  });

  it("prioriza CONFIGURADO sobre PRESENTE", () => {
    const items = buildLocalConnectorInventory({
      ...empty,
      hasKeywordExpectation: true,
      hasKeywordFixturesOrResults: true,
    });
    const keyword = items.find((i) => i.id === "keyword")!;
    expect(keyword.state).toBe(CONNECTOR_STATE.CONFIGURADO);
  });

  it("marca PRESENTE quando há evidência parcial sem config", () => {
    const items = buildLocalConnectorInventory({
      ...empty,
      hasKeywordFixturesOrResults: true,
      hasInactiveDeploys: true,
      hasCanceledMaintenance: true,
    });
    expect(items.find((i) => i.id === "keyword")!.state).toBe(
      CONNECTOR_STATE.PRESENTE,
    );
    expect(items.find((i) => i.id === "deploy")!.state).toBe(
      CONNECTOR_STATE.PRESENTE,
    );
    expect(items.find((i) => i.id === "maintenance")!.state).toBe(
      CONNECTOR_STATE.PRESENTE,
    );
  });

  it("probe CONFIGURADO para site local; PRESENTE com observações", () => {
    expect(
      buildLocalConnectorInventory({
        ...empty,
        probeIsLocalSite: true,
      }).find((i) => i.id === "probe")!.state,
    ).toBe(CONNECTOR_STATE.CONFIGURADO);

    expect(
      buildLocalConnectorInventory({
        ...empty,
        hasAnyObservations: true,
      }).find((i) => i.id === "probe")!.state,
    ).toBe(CONNECTOR_STATE.PRESENTE);
  });

  it("não inclui segredos — só id, name, state", () => {
    const item = buildLocalConnectorInventory({
      ...empty,
      hasCommerceJourneys: true,
    }).find((i) => i.id === "commerce")!;
    expect(Object.keys(item).sort()).toEqual(["id", "name", "state"]);
  });
});
