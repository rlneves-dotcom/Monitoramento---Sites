import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  alertSiteFilterSessionKey,
  readAlertSiteFilterFromSession,
  resolveStoredAlertSiteFilter,
  writeAlertSiteFilterToSession,
} from "@/lib/alerts";

describe("SPRINT-076 sessionStorage filtro de site avisos", () => {
  const store = new Map<string, string>();
  const fakeStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };

  beforeAll(() => {
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: fakeStorage,
    });
  });

  beforeEach(() => {
    store.clear();
  });

  it("chave por orgId; grava, lê, null remove; isolamento", () => {
    expect(alertSiteFilterSessionKey("org-a")).toBe("alerts.siteFilter:org-a");
    expect(readAlertSiteFilterFromSession("")).toBeNull();
    writeAlertSiteFilterToSession("org-a", "site-1");
    expect(readAlertSiteFilterFromSession("org-a")).toBe("site-1");
    writeAlertSiteFilterToSession("org-b", "site-2");
    expect(readAlertSiteFilterFromSession("org-a")).toBe("site-1");
    writeAlertSiteFilterToSession("org-a", null);
    expect(store.has(alertSiteFilterSessionKey("org-a"))).toBe(false);
    expect(readAlertSiteFilterFromSession("org-a")).toBeNull();
  });

  it("resolveStored só aceita ids permitidos", () => {
    expect(resolveStoredAlertSiteFilter("a", ["a", "b"])).toBe("a");
    expect(resolveStoredAlertSiteFilter("x", ["a", "b"])).toBeNull();
    expect(resolveStoredAlertSiteFilter("", ["a"])).toBeNull();
    expect(resolveStoredAlertSiteFilter("a", [])).toBeNull();
  });
});
