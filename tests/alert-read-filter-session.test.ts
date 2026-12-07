import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  alertReadFilterSessionKey,
  parseStoredAlertReadFilter,
  readAlertReadFilterFromSession,
  writeAlertReadFilterToSession,
} from "@/lib/alerts";

describe("SPRINT-075 sessionStorage filtro leitura avisos", () => {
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

  it("chave por orgId; parse válido/inválido", () => {
    expect(alertReadFilterSessionKey("org-a")).toBe("alerts.readFilter:org-a");
    expect(parseStoredAlertReadFilter("unread")).toBe("unread");
    expect(parseStoredAlertReadFilter("read")).toBe("read");
    expect(parseStoredAlertReadFilter("all")).toBe("all");
    expect(parseStoredAlertReadFilter("NOPE")).toBeNull();
    expect(parseStoredAlertReadFilter(null)).toBeNull();
  });

  it("grava unread/read; all remove; isolamento por org", () => {
    expect(readAlertReadFilterFromSession("")).toBe("all");
    expect(store.size).toBe(0);
    writeAlertReadFilterToSession("org-a", "unread");
    expect(readAlertReadFilterFromSession("org-a")).toBe("unread");
    writeAlertReadFilterToSession("org-b", "read");
    expect(readAlertReadFilterFromSession("org-a")).toBe("unread");
    writeAlertReadFilterToSession("org-a", "all");
    expect(store.has(alertReadFilterSessionKey("org-a"))).toBe(false);
    expect(readAlertReadFilterFromSession("org-a")).toBe("all");
  });

  it("valor inválido → all", () => {
    store.set(alertReadFilterSessionKey("org-x"), "WEIRD");
    expect(readAlertReadFilterFromSession("org-x")).toBe("all");
  });
});
